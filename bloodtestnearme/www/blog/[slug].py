import frappe


def get_context(context):
    slug = frappe.local.form_dict.get("slug")
    blog = frappe.get_all("Blogs", filters={"url": slug}, limit_page_length=1)
    if not blog:
        frappe.throw("Blog not found", frappe.PageNotFoundError)
    context.blog = frappe.get_doc("Blogs", blog[0].name)
    context.title = context.blog.meta_title or context.blog.description_heading_1
    context.meta_description = context.blog.meta_description or context.blog.sub_description_heading_1
    context.related_blogs = frappe.get_all(
        "Blogs", filters={"name": ["!=", context.blog.name]},
        fields=["url", "description_heading_1", "meta_description"], order_by="blog_date desc", limit_page_length=4,
    )
    context.related_packages = frappe.get_all(
        "Packages", filters={"is_active": 1, "offline_package": 0},
        fields=["url", "package_name", "title", "meta_description"], order_by="order_sequence asc", limit_page_length=6,
    )
    context.no_cache = 1
    return context
