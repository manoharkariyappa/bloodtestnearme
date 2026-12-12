import frappe


def execute():
    if frappe.db.exists("Role", "Trigun User"):
        return

    frappe.get_doc(
        {
            "doctype": "Role",
            "role_name": "Trigun User",
            "is_custom": 1,
            "desk_access": 1,
        }
    ).insert(ignore_permissions=True)
