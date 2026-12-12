function loadBloodtestDashboard(wrapper) {
  const moduleDashboardPath = '/desk/bloodtestnearme/bloodtest-dashboard'
  if (window.location.pathname !== moduleDashboardPath) {
    window.history.replaceState(
      window.history.state,
      '',
      `${moduleDashboardPath}${window.location.search}${window.location.hash}`,
    )
  }

  const page = frappe.ui.make_app_page({
    parent: wrapper,
    title: 'Triguna Dashboard',
    single_column: true,
  })

  const shellClass = 'bloodtest-dashboard-shell'
  const shellStyleId = 'bloodtest-dashboard-shell-style'

  let shellStyle = document.getElementById(shellStyleId)
  if (!shellStyle) {
    shellStyle = document.createElement('style')
    shellStyle.id = shellStyleId
    document.head.appendChild(shellStyle)
  }
  shellStyle.textContent = `
      body.${shellClass} .page-head {
        display: flex !important;
        min-height: 56px;
        align-items: center;
        margin: 0 !important;
        padding: 0 24px;
        border-bottom: 1px solid var(--border-color, #ebe7f1);
        background: var(--card-bg, #fff);
      }
      body.${shellClass} .page-head .page-title {
        display: none !important;
      }
      body.${shellClass} .page-head .page-actions {
        display: flex !important;
        width: 100%;
        align-items: center;
        justify-content: space-between;
        flex-direction: row !important;
      }
      body.${shellClass} .bloodtest-dashboard-toolbar {
        display: flex;
        width: 100%;
        min-height: 56px;
        align-items: center;
        gap: 12px;
      }
      body:not(.${shellClass}) .bloodtest-dashboard-toolbar {
        display: none !important;
      }
      body.${shellClass} .bloodtest-company-nav-item {
        display: flex;
        min-width: 150px;
        align-items: center;
      }
      body.${shellClass} .bloodtest-company-control,
      body.${shellClass} .bloodtest-company-fixed {
        width: 100%;
        min-height: 36px;
        padding: 0 11px;
        border: 1px solid var(--border-color, #e8e3ee);
        border-radius: 8px;
        background: var(--control-bg, #faf9fc);
        color: var(--text-color, #55418e);
        font-size: 12px;
        font-weight: 650;
      }
      body.${shellClass} .bloodtest-company-fixed {
        display: inline-flex;
        align-items: center;
        white-space: nowrap;
      }
      body.${shellClass} .bloodtest-search-trigger {
        display: inline-flex;
        min-width: 160px;
        max-width: 560px;
        min-height: 38px;
        flex: 1 1 360px;
        align-items: center;
        justify-content: flex-start;
        gap: 9px;
        padding: 0 10px;
        border: 1px solid var(--border-color, #e8e3ee);
        border-radius: 8px;
        background: var(--control-bg, #faf9fc);
        color: var(--text-color, #55418e);
        cursor: pointer;
        font: inherit;
        text-align: left;
      }
      body.${shellClass} .bloodtest-search-trigger > svg {
        width: 16px;
        height: 16px;
        flex: 0 0 auto;
        color: var(--text-muted, #8b8796);
      }
      body.${shellClass} .bloodtest-search-label {
        overflow: hidden;
        color: var(--text-muted, #8b8796);
        font-size: 12px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      body.${shellClass} .bloodtest-search-shortcut {
        flex: 0 0 auto;
        padding: 2px 6px;
        border: 1px solid var(--border-color, #e8e3ee);
        border-radius: 5px;
        color: var(--text-muted, #8b8796);
        font-size: 9px;
      }
      body.${shellClass} .bloodtest-dashboard-tools {
        display: flex;
        flex: 0 0 auto;
        align-items: center;
        gap: 6px;
      }
      body.${shellClass} .bloodtest-offline-order-action {
        display: inline-flex;
        min-height: 36px;
        flex: 0 0 auto;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 0 11px;
        border-radius: 7px;
        background: linear-gradient(105deg, #51408d, #d43b97);
        color: #fff;
        font-size: 11px;
        font-weight: 650;
        text-decoration: none;
        white-space: nowrap;
      }
      body.${shellClass} .bloodtest-offline-order-action:hover {
        color: #fff;
        filter: brightness(1.05);
      }
      body.${shellClass} .bloodtest-offline-order-action svg {
        width: 14px;
        height: 14px;
      }
      body.${shellClass} .bloodtest-toolbar-icon {
        display: grid;
        width: 36px;
        height: 36px;
        flex: 0 0 auto;
        place-items: center;
        border: 1px solid transparent;
        border-radius: 8px;
        background: transparent;
        color: var(--text-color, #55418e);
        cursor: pointer;
      }
      body.${shellClass} .bloodtest-toolbar-icon:hover {
        border-color: var(--border-color, #e8e3ee);
        background: var(--control-bg, #faf9fc);
      }
      body.${shellClass} .bloodtest-toolbar-icon svg {
        width: 17px;
        height: 17px;
      }
      body.${shellClass} .bloodtest-profile-button {
        display: inline-flex;
        min-height: 36px;
        align-items: center;
        gap: 8px;
        padding: 0 8px 0 4px;
        border: 0;
        border-radius: 8px;
        background: transparent;
        color: var(--text-color, #27213d);
        cursor: pointer;
      }
      body.${shellClass} .bloodtest-profile-button:hover {
        background: var(--control-bg, #faf9fc);
      }
      body.${shellClass} .bloodtest-profile-avatar {
        display: grid;
        width: 28px;
        height: 28px;
        place-items: center;
        border-radius: 50%;
        background: #f1e9fa;
        color: #69449b;
        font-size: 11px;
        font-weight: 700;
      }
      body.${shellClass} .bloodtest-profile-name {
        max-width: 120px;
        overflow: hidden;
        font-size: 11px;
        font-weight: 650;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      body.${shellClass} .bloodtest-profile-button .icon {
        width: 12px;
        height: 12px;
      }
      body.${shellClass} .bloodtest-profile-wrap {
        position: relative;
      }
      body.${shellClass} .bloodtest-profile-menu[hidden] {
        display: none !important;
      }
      body.${shellClass} .bloodtest-profile-menu {
        position: absolute;
        top: calc(100% + 8px);
        right: 0;
        z-index: 1200;
        width: 220px;
        padding: 6px;
        border: 1px solid var(--border-color, #e8e3ee);
        border-radius: 9px;
        background: var(--card-bg, #fff);
        box-shadow: 0 10px 28px rgb(25 20 40 / 16%);
      }
      body.${shellClass} .bloodtest-profile-menu-heading {
        padding: 10px 11px;
        border-bottom: 1px solid var(--border-color, #e8e3ee);
        color: var(--text-color, #27213d);
        font-size: 11px;
        font-weight: 700;
      }
      body.${shellClass} .bloodtest-profile-menu button,
      body.${shellClass} .bloodtest-profile-menu a {
        display: flex;
        width: 100%;
        min-height: 36px;
        align-items: center;
        padding: 0 11px;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: var(--text-color, #55418e);
        cursor: pointer;
        font: inherit;
        font-size: 11px;
        text-align: left;
        text-decoration: none;
      }
      body.${shellClass} .bloodtest-profile-menu button:hover,
      body.${shellClass} .bloodtest-profile-menu a:hover {
        background: var(--control-bg, #f5f0fa);
      }
      body.${shellClass} .bloodtest-profile-menu .bloodtest-logout {
        color: #c34242;
      }
      @media (max-width: 760px) {
        body.${shellClass} .page-head {
          padding: 0 10px;
        }
        body.${shellClass} .bloodtest-dashboard-toolbar {
          gap: 6px;
        }
        body.${shellClass} .bloodtest-company-nav-item {
          min-width: 120px;
        }
        body.${shellClass} .bloodtest-search-trigger {
          flex-basis: 120px;
          padding: 0 7px;
        }
        body.${shellClass} .bloodtest-search-shortcut {
          display: none;
        }
        body.${shellClass} .bloodtest-dashboard-tools {
          gap: 0;
        }
        body.${shellClass} .bloodtest-offline-order-label {
          display: none;
        }
        body.${shellClass} .bloodtest-offline-order-action {
          width: 34px;
          min-height: 34px;
          padding: 0;
        }
        body.${shellClass} .bloodtest-toolbar-icon {
          width: 32px;
          height: 34px;
        }
        body.${shellClass} .bloodtest-profile-name,
        body.${shellClass} .bloodtest-profile-button .icon {
          display: none;
        }
      }
      @media (max-width: 500px) {
        body.${shellClass} .bloodtest-company-nav-item {
          min-width: 92px;
        }
        body.${shellClass} .bloodtest-company-control,
        body.${shellClass} .bloodtest-company-fixed {
          padding: 0 5px;
          font-size: 10px;
        }
        body.${shellClass} .bloodtest-search-trigger {
          min-width: 38px;
          flex: 0 1 38px;
          padding: 0 10px;
        }
        body.${shellClass} .bloodtest-search-label,
        body.${shellClass} .bloodtest-search-shortcut {
          display: none;
        }
      }
      body.${shellClass} .page-container,
      body.${shellClass} .page-body,
      body.${shellClass} .layout-main-section-wrapper {
        margin: 0 !important;
        padding: 0 !important;
      }
    `

  const dashboard = $('<iframe>', {
    title: 'Triguna Dashboard',
    src: '/assets/bloodtestnearme/frontend/index.html?dashboard=cards-v1',
  }).css({
    display: 'block',
    width: '100%',
    height: 'calc(100vh - 58px)',
    minHeight: '400px',
    border: '0',
    background: '#f5f7fb',
  })

  const dashboardFrame = dashboard[0]
  let dashboardContext = null
  let dashboardContextError = null

  function sendDashboardMessage(message) {
    dashboardFrame.contentWindow?.postMessage(message, window.location.origin)
  }

  function applyDashboardFrameTheme() {
    const root = document.documentElement
    const mode = (root.getAttribute('data-theme-mode') || root.getAttribute('data-theme')) === 'dark'
      ? 'dark'
      : 'light'
    dashboardFrame.contentDocument?.querySelector('.dashboard')?.classList.toggle(
      'theme-dark',
      mode === 'dark',
    )
    sendDashboardMessage({ type: 'bloodtest-dashboard-theme', mode })
  }

  function renderDashboardToolbar(context, attempt = 0) {
    context = {
      company_mode: 'all',
      companies: [],
      selected_company: '',
      role: '',
      full_name: frappe.session?.user || 'User',
      user: frappe.session?.user || 'User',
      ...context,
    }
    context.companies = Array.isArray(context.companies) ? context.companies : []

    const pageActions = document.querySelector('.page-head .page-actions')
    const toolbarHost = pageActions || page.body?.[0]
    if (!toolbarHost) {
      if (attempt < 20) window.setTimeout(() => renderDashboardToolbar(context, attempt + 1), 100)
      return
    }

    toolbarHost.querySelector('.bloodtest-dashboard-toolbar')?.remove()
    const toolbar = document.createElement('div')
    toolbar.className = 'bloodtest-dashboard-toolbar'

    const item = document.createElement('div')
    item.className = 'nav-item bloodtest-company-nav-item'

    if (context.company_mode === 'fixed') {
      const fixedCompany = document.createElement('span')
      fixedCompany.className = 'bloodtest-company-fixed'
      fixedCompany.textContent = context.selected_company
      item.appendChild(fixedCompany)
    } else {
      const companySelect = document.createElement('select')
      companySelect.className = 'bloodtest-company-control'
      companySelect.setAttribute('aria-label', 'Select company')

      if (context.company_mode === 'all') {
        const allCompanies = document.createElement('option')
        allCompanies.value = ''
        allCompanies.textContent = 'All Companies'
        companySelect.appendChild(allCompanies)
      }

      context.companies.forEach((company) => {
        const option = document.createElement('option')
        option.value = company
        option.textContent = company
        companySelect.appendChild(option)
      })
      companySelect.value = context.selected_company || ''
      companySelect.addEventListener('change', () => {
        sendDashboardMessage({
          type: 'bloodtest-dashboard-company',
          company: companySelect.value,
        })
      })
      item.appendChild(companySelect)
    }

    const search = document.createElement('button')
    search.type = 'button'
    search.className = 'bloodtest-search-trigger'
    search.setAttribute('aria-label', 'Open Frappe global search')
    search.title = 'Open Frappe global search'
    search.innerHTML = frappe.utils.icon('search', 'sm')
    const searchLabel = document.createElement('span')
    searchLabel.className = 'bloodtest-search-label'
    searchLabel.textContent = 'Search or type a command'
    const shortcut = document.createElement('span')
    shortcut.className = 'bloodtest-search-shortcut'
    shortcut.textContent = frappe.utils.is_mac?.() ? '⌘K' : 'Ctrl K'
    search.append(searchLabel, shortcut)

    const tools = document.createElement('div')
    tools.className = 'bloodtest-dashboard-tools'
    const createIconButton = (icon, label) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'bloodtest-toolbar-icon'
      button.setAttribute('aria-label', label)
      button.title = label
      button.innerHTML = frappe.utils.icon(icon, 'sm')
      tools.appendChild(button)
      return button
    }

    if (context.role !== 'technician') {
      const offlineOrderAction = document.createElement('a')
      offlineOrderAction.className = 'bloodtest-offline-order-action'
      offlineOrderAction.href = '/app/offline-order/new-offline-order'
      offlineOrderAction.setAttribute('aria-label', 'Create new offline order')
      offlineOrderAction.title = 'Create new offline order'
      offlineOrderAction.innerHTML = `${frappe.utils.icon('plus', 'sm')}<span class="bloodtest-offline-order-label">New Offline Order</span>`
      tools.appendChild(offlineOrderAction)
    }

    search.addEventListener('click', () => {
      const awesomeBar = frappe.app?.awesome_bar
      if (awesomeBar?.open) {
        awesomeBar.open()
      } else {
        document.querySelector('.navbar-modal-search-mobile')?.click()
      }
    })

    const isDarkMode = () => {
      const root = document.documentElement
      return (root.getAttribute('data-theme-mode') || root.getAttribute('data-theme')) === 'dark'
    }
    const themeButton = createIconButton(isDarkMode() ? 'sun' : 'moon', 'Switch to dark mode')
    const updateThemeButton = () => {
      const dark = isDarkMode()
      themeButton.innerHTML = frappe.utils.icon(dark ? 'sun' : 'moon', 'sm')
      themeButton.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode')
      themeButton.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
    }
    themeButton.addEventListener('click', () => {
      const mode = isDarkMode() ? 'light' : 'dark'
      document.documentElement.setAttribute('data-theme-mode', mode)
      frappe.ui.set_theme?.(mode)
      frappe.xcall('frappe.core.doctype.user.user.switch_theme', {
        theme: mode === 'dark' ? 'Dark' : 'Light',
      }).catch((themeError) => console.error('Could not save dashboard theme', themeError))
      applyDashboardFrameTheme()
      updateThemeButton()
    })
    new MutationObserver(() => {
      updateThemeButton()
      applyDashboardFrameTheme()
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-theme-mode'],
    })

    const notificationButton = createIconButton('bell', 'Notifications')
    notificationButton.addEventListener('click', () => {
      const trigger = Array.from(document.querySelectorAll('.sidebar-notification'))
        .find((element) => element.getClientRects().length)
      trigger?.click()
    })

    const profileWrap = document.createElement('div')
    profileWrap.className = 'bloodtest-profile-wrap'
    const profileButton = document.createElement('button')
    profileButton.type = 'button'
    profileButton.className = 'bloodtest-profile-button'
    profileButton.setAttribute('aria-label', `User menu for ${context.full_name}`)
    profileButton.setAttribute('aria-haspopup', 'menu')
    profileButton.setAttribute('aria-expanded', 'false')
    const avatar = document.createElement('span')
    avatar.className = 'bloodtest-profile-avatar'
    avatar.textContent = (context.full_name || context.user || 'U').trim().charAt(0).toUpperCase()
    const profileName = document.createElement('span')
    profileName.className = 'bloodtest-profile-name'
    profileName.textContent = context.full_name || context.user
    profileButton.append(avatar, profileName)
    profileButton.insertAdjacentHTML('beforeend', frappe.utils.icon('chevron-down', 'sm'))
    const profileMenu = document.createElement('div')
    profileMenu.className = 'bloodtest-profile-menu'
    profileMenu.setAttribute('role', 'menu')
    profileMenu.hidden = true
    const profileHeading = document.createElement('div')
    profileHeading.className = 'bloodtest-profile-menu-heading'
    profileHeading.textContent = context.full_name || context.user
    const profileLink = document.createElement('a')
    profileLink.href = '/desk/profile'
    profileLink.setAttribute('role', 'menuitem')
    profileLink.textContent = 'Profile'
    const settingsButton = document.createElement('button')
    settingsButton.type = 'button'
    settingsButton.setAttribute('role', 'menuitem')
    settingsButton.textContent = 'Settings'
    settingsButton.addEventListener('click', () => frappe.ui.open_user_settings())
    const logoutButton = document.createElement('button')
    logoutButton.type = 'button'
    logoutButton.className = 'bloodtest-logout'
    logoutButton.setAttribute('role', 'menuitem')
    logoutButton.textContent = 'Sign out'
    logoutButton.addEventListener('click', () => frappe.app.logout())
    profileMenu.append(profileHeading, profileLink, settingsButton, logoutButton)

    const closeProfileMenu = () => {
      profileMenu.hidden = true
      profileButton.setAttribute('aria-expanded', 'false')
      document.removeEventListener('click', closeOnOutsideClick, true)
    }
    const closeOnOutsideClick = (event) => {
      if (!profileWrap.contains(event.target)) closeProfileMenu()
    }
    profileButton.addEventListener('click', (event) => {
      event.stopPropagation()
      const open = profileMenu.hidden
      profileMenu.hidden = !open
      profileButton.setAttribute('aria-expanded', String(open))
      if (open) {
        document.addEventListener('click', closeOnOutsideClick, true)
      } else {
        document.removeEventListener('click', closeOnOutsideClick, true)
      }
    })
    profileWrap.append(profileButton, profileMenu)
    tools.appendChild(profileWrap)

    toolbar.append(item, search, tools)
    toolbarHost.prepend(toolbar)
  }

  dashboardFrame.addEventListener('load', () => {
    applyDashboardFrameTheme()
    const root = document.documentElement
    const mode = root.getAttribute('data-theme-mode') || root.getAttribute('data-theme') || 'light'
    sendDashboardMessage({ type: 'bloodtest-dashboard-theme', mode })
    if (dashboardContext) {
      sendDashboardMessage({ type: 'bloodtest-dashboard-context', context: dashboardContext })
    } else if (dashboardContextError) {
      sendDashboardMessage({
        type: 'bloodtest-dashboard-context-error',
        message: dashboardContextError,
      })
    }
  })

  frappe.call({
    method: 'bloodtestnearme.api.dashboard.get_dashboard_context',
    callback: (response) => {
      if (!response.message) {
        dashboardContextError = 'Dashboard access could not be loaded for this account.'
        sendDashboardMessage({
          type: 'bloodtest-dashboard-context-error',
          message: dashboardContextError,
        })
        return
      }

      dashboardContext = response.message
      renderDashboardToolbar(dashboardContext)
      sendDashboardMessage({ type: 'bloodtest-dashboard-context', context: dashboardContext })
    },
    error: () => {
      dashboardContextError = 'Dashboard access could not be loaded. Check your role and Company permissions.'
      sendDashboardMessage({
        type: 'bloodtest-dashboard-context-error',
        message: dashboardContextError,
      })
    },
  })

  $(page.body).empty().css({ padding: 0, margin: 0 }).append(dashboard)

  // Render the Desk navbar immediately. The permissions request below can be
  // slow or unavailable, but the dashboard shell must still have navigation.
  renderDashboardToolbar()

  const activateShell = () => document.body.classList.add(shellClass)
  const deactivateShell = () => document.body.classList.remove(shellClass)
  const activateBloodtestSidebar = () => {
    const sidebar = frappe.app?.sidebar
    if (!sidebar) return
    if (sidebar.current_module !== 'Bloodtestnearme') {
      sidebar.select_shell?.('Bloodtestnearme')
    }
    sidebar.highlight_active_item?.()
  }

  frappe.pages['bloodtest-dashboard'].on_page_show = activateShell
  frappe.pages['bloodtest-dashboard'].on_page_hide = deactivateShell
  frappe.pages['bloodtestnearme/bloodtest-dashboard'].on_page_show = activateShell
  frappe.pages['bloodtestnearme/bloodtest-dashboard'].on_page_hide = deactivateShell
  activateShell()
  activateBloodtestSidebar()
  window.setTimeout(activateBloodtestSidebar, 100)

  if (frappe.router && !frappe.router._bloodtestDashboardShellListener) {
    frappe.router._bloodtestDashboardShellListener = () => {
      const currentRoute = frappe.get_route_str ? frappe.get_route_str() : window.location.pathname
      if (!currentRoute.includes('bloodtest-dashboard')) deactivateShell()
    }
    frappe.router.on('change', frappe.router._bloodtestDashboardShellListener)
  }
}

frappe.pages['bloodtest-dashboard'].on_page_load = loadBloodtestDashboard
frappe.pages['bloodtestnearme/bloodtest-dashboard'] =
  frappe.pages['bloodtestnearme/bloodtest-dashboard'] || {}
frappe.pages['bloodtestnearme/bloodtest-dashboard'].on_page_load = loadBloodtestDashboard
