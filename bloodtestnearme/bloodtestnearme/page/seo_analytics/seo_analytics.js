frappe.pages['seo-analytics'].on_page_load = function (wrapper) {
  const page = frappe.ui.make_app_page({
    parent: wrapper,
    title: 'SEO Referral Analytics',
    single_column: true,
  })

  $(page.body).html(`
    <div class="seo-analytics" style="padding: 24px">
      <p>AI and search referral visits from the last 30 days.</p>
      <div class="seo-analytics-summary" style="display:flex;gap:24px;margin:20px 0"></div>
      <table class="table table-bordered"><thead><tr><th>Source</th><th>AI referral</th><th>Visits</th></tr></thead><tbody></tbody></table>
    </div>
  `)

  frappe.call({
    method: 'bloodtestnearme.api.seo.get_referral_summary',
    callback: (response) => {
      const data = response.message || { total: 0, ai_total: 0, sources: [] }
      $(page.body).find('.seo-analytics-summary').html(`
        <strong>Total visits: ${data.total}</strong>
        <strong>AI referrals: ${data.ai_total}</strong>
      `)
      $(page.body).find('tbody').html((data.sources || []).map((row) => `
        <tr><td>${frappe.utils.escape_html(row.source || '')}</td><td>${row.is_ai_referral ? 'Yes' : 'No'}</td><td>${row.visits}</td></tr>
      `).join(''))
    },
  })
}
