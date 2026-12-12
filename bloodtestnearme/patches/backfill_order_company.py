import frappe


def execute():
    company = frappe.defaults.get_global_default("company")
    if not company or not frappe.db.exists("Company", company):
        return

    frappe.db.sql(
        """
        UPDATE `tabOrder`
        SET company = %s
        WHERE IFNULL(company, '') = ''
        """,
        company,
    )
