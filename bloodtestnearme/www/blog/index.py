import frappe


def get_context(context):
    context.no_cache = 1
    context.title = "Blood Test Health Articles"
    context.meta_description = "Evidence-based blood test and diagnostic health articles from Triguna Healthcare."
    context.blogs = frappe.get_all(
        "Blogs",
        fields=["name", "url", "thumbnail_image", "description_heading_1", "meta_description", "blog_date"],
        order_by="blog_date desc, creation desc",
    )
    context.packages = frappe.get_all(
        "Packages",
        filters={"is_active": 1, "offline_package": 0},
        fields=["package_name", "url", "title", "meta_description"],
        order_by="order_sequence asc",
        limit_page_length=6,
    )
    return context
