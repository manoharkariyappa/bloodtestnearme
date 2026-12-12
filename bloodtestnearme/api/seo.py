import hashlib
import re

import frappe
from frappe.utils import nowdate


AI_REFERRER_HOSTS = {
    "chat.openai.com", "chatgpt.com", "perplexity.ai", "www.perplexity.ai",
    "gemini.google.com", "copilot.microsoft.com",
}


def _host(value):
    return (value or "").split("//")[-1].split("/")[0].split(":")[0].lower()


@frappe.whitelist(allow_guest=True)
def track_referral(referrer=None, landing_path=None, utm_source=None):
    """Record an anonymised AI/search referral without storing visitor identity."""
    referrer_host = _host(referrer)
    source = (utm_source or referrer_host or "direct")[:140]
    if not referrer_host and source == "direct":
        return {"tracked": False}
    event = frappe.get_doc({
        "doctype": "SEO Referral Event",
        "event_date": nowdate(),
        "source": source,
        "referrer_host": referrer_host[:140],
        "landing_path": (landing_path or "/")[:500],
        "is_ai_referral": int(referrer_host in AI_REFERRER_HOSTS or source.lower() in AI_REFERRER_HOSTS),
    })
    event.insert(ignore_permissions=True)
    frappe.db.commit()
    return {"tracked": True}


@frappe.whitelist()
def get_referral_summary(days=30):
    """Return the data used by the SEO Referral Analytics desk page."""
    days = max(1, min(int(days or 30), 365))
    rows = frappe.db.sql(
        """
        SELECT source, is_ai_referral, COUNT(*) AS visits
        FROM `tabSEO Referral Event`
        WHERE event_date >= DATE_SUB(CURDATE(), INTERVAL %s DAY)
        GROUP BY source, is_ai_referral
        ORDER BY visits DESC
        """,
        days,
        as_dict=True,
    )
    return {
        "days": days,
        "total": sum(row.visits for row in rows),
        "ai_total": sum(row.visits for row in rows if row.is_ai_referral),
        "sources": rows,
    }


def _plain(value):
    return re.sub(r"\s+", " ", frappe.utils.strip_html(value or "")).strip()


def _audit_record(name, url, issue_type, details):
    frappe.get_doc({
        "doctype": "SEO Content Audit", "audit_date": nowdate(),
        "content_type": "Content", "content_name": name, "url": url,
        "issue_type": issue_type, "details": details,
    }).insert(ignore_permissions=True)


def run_content_audit():
    """Find thin, missing-meta, and duplicate public blog/package content."""
    if not frappe.db.exists("DocType", "SEO Content Audit"):
        return
    frappe.db.delete("SEO Content Audit", {"audit_date": nowdate()})
    seen = {}
    records = frappe.get_all("Blogs", fields=["name", "url", "meta_title", "meta_description", "description_1"])
    records.extend(frappe.get_all(
        "Packages", filters={"is_active": 1, "offline_package": 0},
        fields=["name1 as name", "url", "title as meta_title", "meta_description", "description"],
    ))
    for record in records:
        content = _plain(record.get("description_1") or record.get("description"))
        if len(content) < 160:
            _audit_record(record.name, record.url, "thin-content", "Less than 160 visible characters.")
        if not record.get("meta_title"):
            _audit_record(record.name, record.url, "missing-meta-title", "Add a unique SEO title.")
        if not record.get("meta_description"):
            _audit_record(record.name, record.url, "missing-meta-description", "Add a unique meta description.")
        fingerprint = hashlib.sha256(content.lower().encode()).hexdigest()
        if content and fingerprint in seen:
            _audit_record(record.name, record.url, "duplicate-content", f"Matches {seen[fingerprint]}.")
        elif content:
            seen[fingerprint] = record.name
