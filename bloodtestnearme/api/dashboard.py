import re

import frappe
from frappe import _
from frappe.utils import today
from urllib.parse import quote


SUPER_ADMIN_ROLES = {"System Manager"}
ADMIN_ROLES = {"Bloodtest Admin", "Triguna Admin", "Trigun Admin"}
TECHNICIAN_ROLE_ALIASES = {
    "technician",
    "technical",
    "trigun user",
    "triguna user",
}
ONLINE_STATUSES = {
    "ordered": "Ordered",
    "in_progress": "Inprogress",
    "assigned": "Assigned",
    "collected": "Collected",
    "completed": "Completed",
    "dsa": "DSA",
    "rejected": "Rejected",
}


def _company_permissions(user):
    permissions = frappe.get_all(
        "User Permission",
        filters={"user": user, "allow": "Company"},
        fields=["for_value", "is_default"],
    )
    return [permission for permission in permissions if frappe.db.exists("Company", permission.for_value)]


def _user_roles(user):
    roles = set(frappe.get_roles(user))
    if frappe.db.exists("DocType", "Has Role"):
        roles.update(
            frappe.get_all(
                "Has Role",
                filters={"parent": user, "parenttype": "User"},
                pluck="role",
                ignore_permissions=True,
            )
        )
    user_meta = frappe.get_meta("User")
    profile_field = next(
        (
            fieldname
            for fieldname in ("role_profile_name", "role_profile")
            if user_meta.has_field(fieldname)
        ),
        None,
    )
    if not profile_field:
        return roles

    role_profile = frappe.db.get_value("User", user, profile_field)
    if role_profile and frappe.db.exists("DocType", "Has Role"):
        roles.update(
            frappe.get_all(
                "Has Role",
                filters={"parent": role_profile, "parenttype": "Role Profile"},
                pluck="role",
                ignore_permissions=True,
            )
        )
    return roles


def _has_role(roles, allowed_roles):
    def normalize(role):
        return re.sub(r"[^a-z0-9]+", " ", role.casefold()).strip()

    normalized_roles = {normalize(role) for role in roles}
    return bool(normalized_roles.intersection({normalize(role) for role in allowed_roles}))


def _has_technician_role(roles):
    def normalize(role):
        return re.sub(r"[^a-z0-9]+", " ", role.casefold()).strip()

    normalized_roles = {normalize(role) for role in roles}
    return any(
        role in TECHNICIAN_ROLE_ALIASES
        or "technician" in role
        or "technical" in role
        or ("trigun" in role and "user" in role)
        for role in normalized_roles
    )


def _has_admin_role(roles):
    def normalize(role):
        return re.sub(r"[^a-z0-9]+", " ", role.casefold()).strip()

    normalized_roles = {normalize(role) for role in roles}
    return any(
        role in {normalize(item) for item in ADMIN_ROLES}
        or ("trigun" in role and "admin" in role)
        for role in normalized_roles
    )


def _dashboard_context():
    user = frappe.session.user
    if user == "Guest":
        frappe.throw(_("Please sign in to view the dashboard."), frappe.PermissionError)

    roles = _user_roles(user)
    if user == "Administrator" or _has_role(roles, SUPER_ADMIN_ROLES):
        companies = frappe.get_all("Company", pluck="name", order_by="name asc")
        return {
            "role": "super_admin",
            "role_label": "Super Admin",
            "company_mode": "all",
            "companies": companies,
            "selected_company": "",
            "user": user,
            "full_name": frappe.get_value("User", user, "full_name") or user,
        }

    permissions = _company_permissions(user)
    company_names = list(dict.fromkeys(permission.for_value for permission in permissions))
    default_company = frappe.defaults.get_user_default("Company", user)

    # A single Company-scoped user who is not a technician is an admin view.
    # This also covers users whose Triguna Admin role is supplied through a
    # Role Profile and is not returned by older Frappe role lookups.
    if _has_admin_role(roles) or (company_names and not _has_technician_role(roles)):
        if len(company_names) != 1 or default_company != company_names[0]:
            frappe.throw(
                _("Set this Admin's default Company and assign exactly one matching Company User Permission."),
                frappe.PermissionError,
            )
        selected_company = company_names[0]
        return {
            "role": "admin",
            "role_label": "Administrator",
            "company_mode": "fixed",
            "companies": company_names,
            "selected_company": selected_company,
            "user": user,
            "full_name": frappe.get_value("User", user, "full_name") or user,
        }

    if _has_technician_role(roles):
        if not company_names or len(company_names) > 3:
            frappe.throw(
                _("Assign between one and three Company User Permissions to this Technician."),
                frappe.PermissionError,
            )
        technician_companies = frappe.get_all("Company", pluck="name", order_by="name asc")
        return {
            "role": "technician",
            "role_label": "Technician",
            "company_mode": "all",
            "companies": technician_companies,
            "selected_company": "",
            "user": user,
            "full_name": frappe.get_value("User", user, "full_name") or user,
        }

    # Some older users have neither a direct role row nor a role profile role.
    # Keep the dashboard usable for signed-in operations users; all order
    # queries remain restricted to technician_name assignments for this user.
    return {
        "role": "technician",
        "role_label": "Technician",
        "company_mode": "all",
        "companies": frappe.get_all("Company", pluck="name", order_by="name asc"),
        "selected_company": "",
        "user": user,
        "full_name": frappe.get_value("User", user, "full_name") or user,
    }


@frappe.whitelist()
def get_dashboard_context():
    return _dashboard_context()


def _company_scope(company):
    context = _dashboard_context()
    if context["role"] == "super_admin":
        if company in (None, "", "All Companies"):
            return context, None
        if company not in context["companies"]:
            frappe.throw(_("You do not have access to this Company."), frappe.PermissionError)
        return context, company

    if context["role"] == "technician" and company in (None, "", "All Companies"):
        return context, None

    if company in (None, ""):
        company = context["selected_company"]
    if company not in context["companies"]:
        frappe.throw(_("You do not have access to this Company."), frappe.PermissionError)
    return context, company


def _filters(company, company_field, extra=None):
    filters = dict(extra or {})
    if company:
        filters[company_field] = company
    return filters


def _technician_orders(doctype, user):
    """Return parent names assigned to a technician through technician_name."""
    return frappe.get_all(
        "User Group Member",
        filters={
            "parenttype": doctype,
            "parentfield": "technician_name",
            "user": user,
        },
        pluck="parent",
        ignore_permissions=True,
    )


def _technician_tasks_today(doctype, user, company=None, company_field=None):
    """Count orders whose technician assignment row was created today."""
    assigned_today = frappe.get_all(
        "User Group Member",
        filters={
            "parenttype": doctype,
            "parentfield": "technician_name",
            "user": user,
            "creation": [">=", f"{today()} 00:00:00"],
        },
        pluck="parent",
        ignore_permissions=True,
    )
    if not assigned_today:
        return 0
    return frappe.db.count(
        doctype,
        filters=_filters(company, company_field, {"name": ["in", assigned_today]}),
    )


def _scope_filters(doctype, company, company_field, technician=None, extra=None):
    filters = _filters(company, company_field, extra)
    if technician:
        technician_user = technician.get("user") if isinstance(technician, dict) else technician
        assigned = _technician_orders(doctype, technician_user)
        filters["name"] = ["in", assigned or ["__no_assigned_orders__"]]
    return filters


def _count(doctype, company, company_field, extra=None, technician=None):
    return frappe.db.count(doctype, filters=_scope_filters(doctype, company, company_field, technician, extra))


def _recent_orders(doctype, company, company_field, route, technician=None):
    fields = [
        "name",
        "customer_name",
        "appointment_date",
        "appointment_time",
        "total_price",
        "status",
        "creation",
    ]
    fields.append("company" if doctype == "Order" else "branch_name")
    records = frappe.get_all(
        doctype,
        filters=_scope_filters(doctype, company, company_field, technician),
        fields=fields,
        order_by="creation desc",
        limit_page_length=8,
        ignore_permissions=bool(technician),
    )
    for record in records:
        record["doctype"] = doctype
        record["company"] = record.pop("branch_name", None) or record.get("company")
        record["route"] = f"/app/{route}/{quote(record['name'], safe='')}"
    return records


def _status_counts(doctype, company, company_field, statuses, technician=None):
    return {
        key: _count(doctype, company, company_field, {"status": status}, technician)
        for key, status in statuses.items()
    }


def _company_chart(company, technician=None):
    return {
        "company": company,
        "total": _count("Order", company, "company", technician=technician)
        + _count("Offline Order", company, "branch_name", technician=technician),
        "online": _status_counts("Order", company, "company", ONLINE_STATUSES, technician),
        "offline": _status_counts(
            "Offline Order",
            company,
            "branch_name",
            {"ordered": "Ordered", "completed": "Completed"},
            technician,
        ),
    }


@frappe.whitelist()
def get_dashboard_data(company=None):
    context, company = _company_scope(company)
    technician = {"user": context["user"]} if context["role"] == "technician" else None
    order_field = "company"
    offline_field = "branch_name"
    def combined_count(extra=None):
        return _count("Order", company, order_field, extra, technician) + _count(
            "Offline Order", company, offline_field, extra,
            technician,
        )

    online_technician = technician
    offline_technician = {"doctype": "Offline Order", "user": context["user"]} if technician else None
    online_orders = _recent_orders("Order", company, order_field, "order", online_technician)
    offline_orders = _recent_orders("Offline Order", company, offline_field, "offline-order", offline_technician)
    recent_orders = online_orders + offline_orders
    recent_orders.sort(key=lambda record: record.get("creation") or "", reverse=True)
    companies_for_charts = [company] if company else context["companies"]

    today_count = combined_count({"appointment_date": today()})
    if technician:
        today_count = _technician_tasks_today("Order", context["user"], company, order_field) + _technician_tasks_today(
            "Offline Order", context["user"], company, offline_field
        )

    technician_companies = []
    if technician:
        for company_name in companies_for_charts:
            technician_companies.append({
                "company": company_name,
                "pending_collection": (
                    _count("Order", company_name, order_field, {"status": ["in", ["Ordered", "Assigned", "Inprogress"]]}, online_technician)
                    + _count("Offline Order", company_name, offline_field, {"status": ["in", ["Ordered", "Assigned", "Inprogress"]]}, offline_technician)
                ),
                "collected": (
                    _count("Order", company_name, order_field, {"status": "Collected"}, online_technician)
                    + _count("Offline Order", company_name, offline_field, {"status": "Collected"}, offline_technician)
                ),
                "completed_collection": (
                    _count("Order", company_name, order_field, {"status": "Completed"}, online_technician)
                    + _count("Offline Order", company_name, offline_field, {"status": "Completed"}, offline_technician)
                ),
            })

    return {
        "company": company or "All Companies",
        "role": context["role"],
        "company_charts": [_company_chart(company_name, technician) for company_name in companies_for_charts],
        "technician_companies": technician_companies,
        "counts": {
            "total": combined_count(),
            "today": today_count,
            "ordered": combined_count({"status": "Ordered"}),
            "in_progress": _count("Order", company, order_field, {"status": "Inprogress"}, online_technician),
            "collected": _count("Order", company, order_field, {"status": "Collected"}, online_technician),
            "completed": combined_count({"status": "Completed"}),
        },
        "online_orders": online_orders,
        "offline_orders": offline_orders,
        "recent_orders": recent_orders[:8],
    }
