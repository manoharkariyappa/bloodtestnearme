import frappe
from frappe.utils import get_url


def get_context(context):
    context.no_cache = 1
    images = []
    for row in frappe.get_all("Blogs", fields=["url", "header_image", "thumbnail_image"]):
        for image in (row.header_image, row.thumbnail_image):
            if image:
                images.append({"loc": get_url(f"/blog/{row.url}"), "image": get_url(image)})
    for row in frappe.get_all("Packages", filters={"is_active": 1, "offline_package": 0}, fields=["url", "image"]):
        if row.image:
            images.append({"loc": get_url(f"/package/{row.url}"), "image": get_url(row.image)})
    context.images = images
    return context
