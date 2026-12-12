import frappe


def execute():
    for role_name in ("Bloodtest Admin", "Technician", "Trigun User"):
        if frappe.db.exists("Role", role_name):
            continue

        frappe.get_doc(
            {
                "doctype": "Role",
                "role_name": role_name,
                "is_custom": 1,
                "desk_access": 1,
            }
        ).insert(ignore_permissions=True)
