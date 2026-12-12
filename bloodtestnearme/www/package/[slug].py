import frappe


def get_context(context):
    slug = frappe.local.form_dict.get("slug")
    package = frappe.get_all("Packages", filters={"url": slug, "is_active": 1, "offline_package": 0}, limit_page_length=1)
    if not package:
        frappe.throw("Package not found", frappe.PageNotFoundError)
    context.package = frappe.get_doc("Packages", package[0].name)
    context.title = context.package.title or context.package.package_name
    context.meta_description = context.package.meta_description or context.package.description
    context.related_tests = [item.strip() for item in (context.package.list_include or "").replace(",", "\n").splitlines() if item.strip()]
    context.related_packages = frappe.get_all(
        "Packages", filters={"category": context.package.category, "url": ["!=", slug], "is_active": 1, "offline_package": 0},
        fields=["url", "package_name", "title", "meta_description"], order_by="order_sequence asc", limit_page_length=6,
    )
    context.related_blogs = frappe.get_all(
        "Blogs", fields=["url", "description_heading_1", "meta_description"], order_by="blog_date desc", limit_page_length=4,
    )
    context.no_cache = 1
    return context
