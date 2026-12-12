# SEO implementation report

This report describes the implementation in the `bloodtestnearme` app. The code is syntax-validated, but the live site still needs a Frappe migration and deployment before these routes and DocTypes are available in production.

| SEO requirement | Status | Implementation |
| --- | --- | --- |
| Internal related test/package/blog blocks | **Implemented** | Server-rendered blog and package pages include related blogs, packages, and package tests from `list_include`. |
| Prerendered or SSR route HTML | **Implemented** | Added Frappe `www` routes for `/blog`, `/blog/<slug>`, and `/package/<slug>` with title, description, Open Graph-compatible page metadata context, and JSON-LD. |
| Real HTTP 404 status | **Implemented** | Missing blog/package routes raise `PageNotFoundError`; the custom `www/404.py` explicitly sets status `404`. Confirm this after deployment through the reverse proxy. |
| Image sitemap | **Implemented** | Added `/image-sitemap.xml`, generated from published blog and package images. |
| XML sitemap | **Implemented** | Added `/sitemap.xml` for the home, blog, and active package URLs. |
| AI-referral analytics dashboard | **Implemented in-app** | Public pages send anonymous referrer/UTM events; events are stored in `SEO Referral Event`; System Managers can use the new **SEO Analytics** Desk page. This is not a replacement for Google Search Console or an external AI provider dashboard. |
| Thin/duplicate-content monitoring | **Implemented** | Daily scheduler audit writes missing-meta, thin-content, and duplicate-content findings to `SEO Content Audit`. |
| Medical article author/reviewer credentials | **Schema and rendering implemented; content population pending** | Blogs now have author name/credentials, medical reviewer name/credentials, and review date fields. Existing articles must be updated with real credentials before this is fully complete. |

## Deployment steps

```bash
bench --site <site> migrate
bench build --app bloodtestnearme
bench restart
```

After deployment, verify:

- `/sitemap.xml`
- `/image-sitemap.xml`
- `/blog/<known-blog-url>`
- `/package/<known-package-url>`
- `/blog/does-not-exist` returns HTTP `404`
- **SEO Analytics** appears for System Managers
- `SEO Content Audit` receives the next daily audit result

AI referral reporting only sees referrers and UTM values exposed by the browser; referrer-stripping, privacy tools, and direct visits cannot be attributed reliably.
