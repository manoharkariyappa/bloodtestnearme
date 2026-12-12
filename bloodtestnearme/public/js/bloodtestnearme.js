(function () {
  const dashboardPath = '/desk/bloodtestnearme/bloodtest-dashboard'
  const rootPaths = new Set([
    '/desk',
    '/desk/',
    '/desk/bloodtestnearme',
    '/desk/bloodtestnearme/',
  ])

  function redirectToBloodtestDashboard() {
    if (!window.frappe?.session?.user || frappe.session.user === 'Guest') {
      return
    }

    if (rootPaths.has(window.location.pathname)) {
      window.location.replace(dashboardPath)
    }
  }

  window.addEventListener('load', redirectToBloodtestDashboard)
  setTimeout(redirectToBloodtestDashboard, 0)
})()
