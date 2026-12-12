(function () {
  const params = new URLSearchParams(window.location.search)
  const source = params.get('utm_source')
  const referrer = document.referrer
  if (!source && !referrer) return
  fetch('/api/method/bloodtestnearme.api.seo.track_referral', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    credentials: 'same-origin',
    body: new URLSearchParams({ referrer, landing_path: window.location.pathname, utm_source: source || '' }),
    keepalive: true,
  }).catch(function () {})
})()
