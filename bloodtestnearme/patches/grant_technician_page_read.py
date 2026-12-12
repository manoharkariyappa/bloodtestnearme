import frappe


def execute():
    """Allow dashboard technicians to open standard Desk pages."""
    role = "Technician"

    if not frappe.db.exists("Role", role):
        return

    page_doctype = frappe.get_doc("DocType", "Page")
    if any(
        permission.role == role
        and permission.permlevel == 0
        and permission.read
        for permission in page_doctype.permissions
    ):
        return

    page_doctype.append(
        "permissions",
        {
            "role": role,
            "permlevel": 0,
            "select": 1,
            "read": 1,
        },
    )
    page_doctype.save(ignore_permissions=True)
    frappe.clear_cache(doctype="Page")
