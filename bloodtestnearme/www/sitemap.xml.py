import frappe
from frappe.utils import get_url


def get_context(context):
    context.no_cache = 1
    urls = [{"loc": get_url("/"), "changefreq": "daily", "priority": "1.0"}]
    urls.extend({"loc": get_url(f"/blog/{row.url}"), "changefreq": "monthly", "priority": "0.7"} for row in frappe.get_all("Blogs", fields=["url"]))
    urls.extend({"loc": get_url(f"/package/{row.url}"), "changefreq": "weekly", "priority": "0.8"} for row in frappe.get_all("Packages", filters={"is_active": 1, "offline_package": 0}, fields=["url"]))
    context.urls = urls
    return context
