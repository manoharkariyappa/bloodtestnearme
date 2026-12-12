<template>
  <main class="dashboard">
    <div v-if="error" class="error-banner" role="alert">
      <FeatherIcon name="alert-circle" />
      <span>{{ error }}</span>
      <button type="button" @click="refreshDashboard">Try again</button>
    </div>

    <section class="welcome-banner" aria-label="Blood test operations overview">
      <div class="welcome-copy">
        <p class="welcome-tag"><span></span> TRIGUNA DIAGNOSTICS · {{ dashboardContext?.role_label || 'OPERATIONS' }}
        </p>
        <h1>{{ greeting }}, <strong>{{ dashboardContext?.full_name || 'Team' }}</strong></h1>
        <p class="welcome-description">{{ roleDescription }}</p>
        <div v-if="!isTechnician" class="welcome-actions">
          <a class="button button-light" href="/app/order" target="_parent">
            <FeatherIcon name="users" />
            <span>Order directory</span>
            <FeatherIcon name="arrow-up-right" />
          </a>
          <a class="button button-outline" href="/app/order/new-order" target="_parent">
            <FeatherIcon name="plus" />
            <span>New booking</span>
          </a>
        </div>
      </div>
      <div class="welcome-profile">
        <div class="profile-mark">T</div>
        <div class="profile-copy">
          <span class="profile-kicker">TODAY'S OPERATIONS</span>
          <strong>{{ countText(dashboardData?.counts.today) }} {{ orderNoun(dashboardData?.counts.today) }}</strong>
          <span>{{ selectedCompanyLabel }} · {{ todayLabel }}</span>
        </div>
        <span class="profile-live"><i></i> Live</span>
      </div>
      <div class="welcome-footer">
        <span>Patient bookings · Diagnostic services · Sample collection</span>
        <span>TRIGUNA HEALTHCARE</span>
      </div>
    </section>

    <section class="summary-section" aria-label="Blood test order summary">
      <div class="section-heading">
        <div>
          <p class="eyebrow">AT A GLANCE</p>
          <h2>{{ overviewTitle }}</h2>
        </div>
        <button class="button button-secondary refresh-button" type="button" :disabled="loading"
          aria-label="Refresh dashboard" @click="refreshDashboard">
          <FeatherIcon name="refresh-cw" :class="{ spinning: loading }" />
          <span>Refresh</span>
        </button>
      </div>
      <div class="summary-grid">
        <a v-for="card in summaryCards" :key="card.label" class="summary-card" :href="card.route"
          target="_parent" :aria-label="`Open ${card.label}`">
          <div class="card-icon" :class="card.tone">
            <FeatherIcon :name="card.icon" />
          </div>
          <div class="card-content">
            <h3>{{ card.label }}</h3>
            <p class="card-value">{{ countText(card.value) }}</p>
            <span class="card-caption">{{ card.caption }}</span>
          </div>
          <span class="card-arrow">
            <FeatherIcon name="arrow-up-right" />
          </span>
        </a>
      </div>
    </section>

    <section v-if="isTechnician" class="technician-section" aria-label="Technician workload by company">
      <div class="section-heading">
        <div>
          <p class="eyebrow">TECHNICIAN WORKLOAD</p>
          <h2>My collection tasks</h2>
          <p class="panel-subtitle">Assigned orders grouped by company</p>
        </div>
        <span class="technician-badge">
          <FeatherIcon name="user-check" /> {{ dashboardContext?.role_label }}
        </span>
      </div>
      <div v-if="!technicianCompanies.length && dashboardData" class="panel table-state empty-state">
        <span class="empty-icon">
          <FeatherIcon name="clipboard" />
        </span>
        <strong>No assigned collection tasks</strong>
        <span>Orders assigned to your technician account will appear here.</span>
      </div>
      <div v-else class="technician-company-grid">
        <article v-for="company in technicianCompanies" :key="company.company" class="technician-company-card">
          <div class="technician-company-heading">
            <span class="company-avatar">
              <FeatherIcon name="briefcase" />
            </span>
            <div>
              <h3>{{ company.company }}</h3><span>Company workload</span>
            </div>
          </div>
          <div class="technician-metrics">
            <div><strong>{{ countText(company.pending_collection) }}</strong><span>Pending collection</span></div>
            <div><strong>{{ countText(company.collected) }}</strong><span>Collected</span></div>
            <div><strong>{{ countText(company.completed_collection) }}</strong><span>Completed</span></div>
          </div>
        </article>
      </div>
    </section>

    <section v-if="!isTechnician" class="company-chart-section" aria-label="Company order status charts">
      <div class="section-heading chart-section-heading">
        <div>
          <p class="eyebrow">ORDER STATUS</p>
          <h2>Company breakdown</h2>
          <p class="panel-subtitle">Online and offline bookings by workflow status</p>
        </div>
        <span class="chart-company-count">{{ companyCharts.length }} {{ companyCharts.length === 1 ? 'company' :
          'companies' }}</span>
      </div>
      <div v-if="loading && !dashboardData" class="chart-loading">Loading company charts…</div>
      <div v-else class="company-chart-grid">
        <article v-for="chart in companyCharts" :key="chart.company" class="company-chart-panel">
          <div class="chart-panel-heading">
            <h3>{{ chart.company }}</h3>
            <span>{{ countText(companyOrderTotal(chart)) }} orders</span>
          </div>
          <div class="chart-canvas-wrap">
            <canvas :ref="(element) => setCompanyChartCanvas(chart.company, element)" role="img"
              :aria-label="`Online and offline order status chart for ${chart.company}`"></canvas>
          </div>
        </article>
      </div>
    </section>

    <section class="orders-grid" :class="{ 'orders-grid-technician': isTechnician }"
      :aria-label="isTechnician ? 'Online orders' : 'Online and offline orders'">
      <article class="panel orders-panel">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">PATIENT BOOKINGS</p>
            <h2>Online orders</h2>
            <p class="panel-subtitle">Recent online orders for {{ selectedCompanyLabel }}</p>
          </div>
          <a class="text-link" href="/app/order" target="_parent">
            View all
            <FeatherIcon name="arrow-up-right" />
          </a>
        </div>
        <div v-if="loading && !dashboardData" class="table-state">
          <span class="loader"></span>
          <span>Loading online orders…</span>
        </div>
        <div v-else-if="dashboardData && !onlineOrders.length" class="table-state empty-state">
          <span class="empty-icon">
            <FeatherIcon name="clipboard" />
          </span>
          <strong>No online orders</strong>
          <span>Online bookings will appear here.</span>
        </div>
        <div v-else class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Order / patient</th>
                <th>Appointment</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in onlineOrders" :key="order.name">
                <td>
                  <a class="patient-link" :href="order.route" target="_parent">
                    {{ order.customer_name || 'Unnamed patient' }}
                  </a>
                  <span class="order-id">{{ order.name }}</span>
                </td>
                <td><span class="appointment-date">{{ formatDate(order.appointment_date) }}</span><span
                    class="appointment-time">{{ order.appointment_time || 'Time not set' }}</span></td>
                <td class="amount-cell">{{ formatCurrency(order.total_price) }}</td>
                <td><span class="status-badge" :class="statusTone(order.status)"><span class="status-dot"></span>{{
                  order.status || 'Unassigned' }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>

      <article v-if="!isTechnician" class="panel orders-panel">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">BRANCH BOOKINGS</p>
            <h2>Offline orders</h2>
            <p class="panel-subtitle">Recent in-person bookings for {{ selectedCompanyLabel }}</p>
          </div>
          <a class="text-link" href="/app/offline-order" target="_parent">
            View all
            <FeatherIcon name="arrow-up-right" />
          </a>
        </div>
        <div v-if="loading && !dashboardData" class="table-state">
          <span class="loader"></span>
          <span>Loading offline orders…</span>
        </div>
        <div v-else-if="dashboardData && !offlineOrders.length" class="table-state empty-state">
          <span class="empty-icon">
            <FeatherIcon name="clipboard" />
          </span>
          <strong>No offline orders</strong>
          <span>In-person bookings will appear here.</span>
        </div>
        <div v-else class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Order / patient</th>
                <th>Appointment</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in offlineOrders" :key="order.name">
                <td>
                  <a class="patient-link" :href="order.route" target="_parent">
                    {{ order.customer_name || 'Unnamed patient' }}
                  </a>
                  <span class="order-id">{{ order.name }}</span>
                </td>
                <td><span class="appointment-date">{{ formatDate(order.appointment_date) }}</span><span
                    class="appointment-time">{{ order.appointment_time || 'Time not set' }}</span></td>
                <td class="amount-cell">{{ formatCurrency(order.total_price) }}</td>
                <td><span class="status-badge" :class="statusTone(order.status)"><span class="status-dot"></span>{{
                  order.status || 'Unassigned' }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
    </section>

    <footer class="dashboard-footer">
      <FeatherIcon name="shield" />
      <span>Live order information · Access controlled by your Frappe account permissions</span>
      <span class="footer-date">{{ todayLabel }}</span>
    </footer>
  </main>
</template>

<script setup>
import { Chart } from 'chart.js/auto'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { FeatherIcon } from 'frappe-ui'

const today = new Date()
const todayFilter = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-')
const dashboardContext = ref(null)
const dashboardData = ref(null)
const selectedCompany = ref('')
const error = ref('')
const loading = ref(false)
const chartCanvases = new Map()
const chartInstances = new Map()
const todayLabel = new Intl.DateTimeFormat('en-IN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
}).format(today)

const greeting = computed(() => {
  const hour = today.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
})

const selectedCompanyLabel = computed(
  () => selectedCompany.value || 'All Companies'
)
const isTechnician = computed(() => dashboardContext.value?.role === 'technician')
const overviewTitle = computed(() => {
  if (dashboardContext.value?.role === 'super_admin') return 'Network overview'
  if (dashboardContext.value?.role === 'technician') return 'Laboratory overview'
  return 'Company overview'
})
const ordersLabel = computed(() => {
  if (dashboardContext.value?.role === 'super_admin') return 'Network orders'
  if (dashboardContext.value?.role === 'technician') return 'Lab orders'
  return 'Company orders'
})
const roleDescription = computed(() => {
  if (dashboardContext.value?.role === 'super_admin') {
    return 'Monitor blood test bookings and workflow across every company.'
  }
  if (dashboardContext.value?.role === 'technician') {
    return `Review bookings and testing progress for ${selectedCompanyLabel.value}.`
  }
  return `Manage blood test bookings and patient workflow for ${selectedCompanyLabel.value}.`
})

const summaryCards = computed(() => [
  {
    label: ordersLabel.value,
    caption: selectedCompanyLabel.value,
    icon: 'clipboard',
    tone: 'tone-blue',
    value: dashboardData.value?.counts.total,
    route: '/app/order',
  },
  {
    label: "Today's orders",
    caption: isTechnician.value ? 'Orders assigned today' : 'Scheduled today',
    icon: 'calendar',
    tone: 'tone-teal',
    value: dashboardData.value?.counts.today,
    route: `/app/order?appointment_date=${todayFilter}`,
  },
  {
    label: 'Awaiting collection',
    caption: 'New orders',
    icon: 'clock',
    tone: 'tone-amber',
    value: dashboardData.value?.counts.ordered,
    route: '/app/order?status=Ordered',
  },
  {
    label: 'Completed tests',
    caption: 'Ready for patients',
    icon: 'check-circle',
    tone: 'tone-violet',
    value: dashboardData.value?.counts.completed,
    route: '/app/order?status=Completed',
  },
])

const companyCharts = computed(() => dashboardData.value?.company_charts || [])
const technicianCompanies = computed(() => dashboardData.value?.technician_companies || [])
const onlineOrders = computed(() => dashboardData.value?.online_orders || [])
const offlineOrders = computed(() => dashboardData.value?.offline_orders || [])
const chartStatuses = [
  { key: 'ordered', label: 'Ordered' },
  { key: 'in_progress', label: 'In progress' },
  { key: 'assigned', label: 'Assigned' },
  { key: 'collected', label: 'Collected' },
  { key: 'completed', label: 'Completed' },
  { key: 'dsa', label: 'DSA' },
  { key: 'rejected', label: 'Rejected' },
]

function setCompanyChartCanvas(company, element) {
  if (element) {
    chartCanvases.set(company, element)
  } else {
    chartCanvases.delete(company)
    chartInstances.get(company)?.destroy()
    chartInstances.delete(company)
  }
}

function companyOrderTotal(companyChart) {
  return companyChart.total
}

function renderCompanyCharts() {
  const dark = document.querySelector('.dashboard')?.classList.contains('theme-dark')
  const labelColor = dark ? '#d9d4e2' : '#696477'
  const gridColor = dark ? '#40394c' : '#e8e4ed'

  companyCharts.value.forEach((companyChart) => {
    const canvas = chartCanvases.get(companyChart.company)
    if (!canvas) return

    chartInstances.get(companyChart.company)?.destroy()
    chartInstances.set(companyChart.company, new Chart(canvas, {
      type: 'bar',
      data: {
        labels: chartStatuses.map((status) => status.label),
        datasets: [
          {
            label: 'Online',
            data: chartStatuses.map((status) => companyChart.online[status.key] || 0),
            backgroundColor: '#7054a5',
            borderRadius: 4,
            maxBarThickness: 22,
          },
          {
            label: 'Offline',
            data: chartStatuses.map((status) => companyChart.offline[status.key] || 0),
            backgroundColor: '#d94798',
            borderRadius: 4,
            maxBarThickness: 22,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: labelColor, usePointStyle: true, boxWidth: 8, padding: 18 },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: labelColor, maxRotation: 0, minRotation: 0, autoSkip: false },
          },
          y: {
            beginAtZero: true,
            ticks: { color: labelColor, precision: 0 },
            grid: { color: gridColor },
          },
        },
      },
    }))
  })
}

watch(companyCharts, async () => {
  await nextTick()
  renderCompanyCharts()
})

async function apiMessage(method, params = {}) {
  const url = new URL(`/api/method/${method}`, window.location.origin)
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) url.searchParams.set(key, value)
  })

  const response = await fetch(url, { credentials: 'same-origin' })
  const result = await response.json()
  if (!response.ok || result.exc) {
    throw new Error(result.message || 'The dashboard request was not authorized.')
  }
  return result.message
}

async function refreshDashboard() {
  if (!dashboardContext.value) return

  error.value = ''
  loading.value = true
  try {
    dashboardData.value = await apiMessage(
      'bloodtestnearme.api.dashboard.get_dashboard_data',
      { company: selectedCompany.value }
    )
  } catch (requestError) {
    error.value =
      requestError?.message || 'Dashboard data could not be loaded. Please try again.'
  } finally {
    loading.value = false
  }
}

function countText(value) {
  if (value == null) return '—'
  const count = Number(value)
  return Number.isFinite(count) ? new Intl.NumberFormat('en-IN').format(count) : '—'
}

function orderNoun(value) {
  return Number(value) === 1 ? 'order' : 'orders'
}

function formatDate(value) {
  if (!value) return 'Date not set'
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function formatCurrency(value) {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return '—'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function statusTone(status) {
  return (
    {
      Ordered: 'status-blue',
      Inprogress: 'status-amber',
      Assigned: 'status-violet',
      Collected: 'status-teal',
      Completed: 'status-green',
      Rejected: 'status-red',
      DSA: 'status-gray',
    }[status] || 'status-gray'
  )
}

function handleDashboardMessage(event) {
  if (event.origin !== window.location.origin || event.source !== window.parent) return

  if (event.data?.type === 'bloodtest-dashboard-theme') {
    document.querySelector('.dashboard')?.classList.toggle('theme-dark', event.data.mode === 'dark')
    nextTick(renderCompanyCharts)
  } else if (event.data?.type === 'bloodtest-dashboard-context') {
    dashboardContext.value = event.data.context
    selectedCompany.value = event.data.context.selected_company || ''
    refreshDashboard()
  } else if (event.data?.type === 'bloodtest-dashboard-company') {
    if (!dashboardContext.value?.companies.includes(event.data.company) && event.data.company) return
    selectedCompany.value = event.data.company || ''
    refreshDashboard()
  } else if (event.data?.type === 'bloodtest-dashboard-context-error') {
    error.value = event.data.message || 'Dashboard access could not be loaded.'
  }
}

onMounted(() => {
  window.addEventListener('message', handleDashboardMessage)
  if (window.parent !== window) {
    try {
      const parentTheme = window.parent.document.documentElement.getAttribute('data-theme-mode') ||
        window.parent.document.documentElement.getAttribute('data-theme')
      document.querySelector('.dashboard')?.classList.toggle('theme-dark', parentTheme === 'dark')
    } catch (themeError) {
      error.value = themeError?.message || ''
    }
  }
  apiMessage('bloodtestnearme.api.dashboard.get_dashboard_context')
    .then((context) => {
      if (!dashboardContext.value) {
        dashboardContext.value = context
        selectedCompany.value = context.selected_company || ''
        refreshDashboard()
      }
    })
    .catch((requestError) => {
      if (!dashboardContext.value) {
        error.value = requestError.message || 'Dashboard access could not be loaded.'
      }
    })
})

onUnmounted(() => {
  window.removeEventListener('message', handleDashboardMessage)
  chartInstances.forEach((chart) => chart.destroy())
})
</script>

<style scoped>
.dashboard {
  min-height: 100vh;
  padding: 38px clamp(20px, 4vw, 64px) 28px;
  background: #f5f7fb;
  color: #172338;
}

.page-header,
.header-actions,
.panel-heading,
.card-topline,
.pipeline-label,
.dashboard-footer {
  display: flex;
  align-items: center;
}

.page-header {
  justify-content: space-between;
  gap: 24px;
  margin: 0 auto 30px;
  max-width: 1440px;
}

.heading-copy h1,
.panel-heading h2 {
  margin: 0;
  color: #172338;
  letter-spacing: -0.035em;
}

.heading-copy h1 {
  font-size: clamp(28px, 3vw, 36px);
  font-weight: 720;
  line-height: 1.2;
}

.eyebrow {
  margin: 0 0 8px;
  color: #718096;
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 0.13em;
}

.subtitle {
  margin: 8px 0 0;
  color: #718096;
  font-size: 14px;
}

.header-actions {
  gap: 10px;
}

.today-label {
  margin-right: 8px;
  color: #68778c;
  font-size: 13px;
  white-space: nowrap;
}

.button {
  display: inline-flex;
  min-height: 40px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 14px;
  border: 1px solid transparent;
  border-radius: 9px;
  font: inherit;
  font-size: 13px;
  font-weight: 650;
  text-decoration: none;
  transition: background 150ms ease, border-color 150ms ease, transform 150ms ease;
}

.button svg,
.text-link svg,
.panel-icon svg,
.all-orders-link svg,
.dashboard-footer svg,
.error-banner svg {
  width: 16px;
  height: 16px;
}

.button:hover {
  transform: translateY(-1px);
}

.button-primary {
  background: #2459e0;
  color: #fff;
  box-shadow: 0 5px 12px rgb(36 89 224 / 16%);
}

.button-primary:hover {
  background: #1748c6;
}

.button-secondary {
  border-color: #e0e6ef;
  background: #fff;
  color: #506078;
}

.button-secondary:hover {
  border-color: #c9d4e4;
  background: #fafdff;
}

.button:disabled {
  cursor: wait;
  opacity: 0.65;
  transform: none;
}

.spinning {
  animation: spin 1s linear infinite;
}

.summary-grid,
.content-grid {
  display: grid;
  max-width: 1440px;
  margin: 0 auto;
  gap: 18px;
}

.summary-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-bottom: 20px;
}

.technician-section {
  max-width: 1440px;
  margin: 0 auto 28px;
}

.technician-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 11px;
  border: 1px solid #e2d8f4;
  border-radius: 999px;
  background: #f8f3ff;
  color: #6a4b9b;
  font-size: 11px;
  font-weight: 650;
}

.technician-badge svg {
  width: 14px;
  height: 14px;
}

.technician-company-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 14px;
}

.technician-company-card {
  padding: 18px;
  border: 1px solid #e8edf4;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 5px 18px rgb(29 50 84 / 3%);
}

.technician-company-heading,
.technician-metrics {
  display: flex;
  align-items: center;
}

.technician-company-heading {
  gap: 10px;
  margin-bottom: 20px;
}

.company-avatar {
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center;
  border-radius: 10px;
  background: #edf3ff;
  color: #3566df;
}

.company-avatar svg {
  width: 16px;
  height: 16px;
}

.technician-company-heading h3 {
  margin: 0 0 3px;
  color: #18243a;
  font-size: 14px;
}

.technician-company-heading span:not(.company-avatar) {
  color: #98a3b3;
  font-size: 11px;
}

.technician-metrics {
  justify-content: space-between;
  gap: 8px;
}

.technician-metrics div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 4px;
}

.technician-metrics strong {
  color: #18243a;
  font-size: 21px;
}

.technician-metrics span {
  color: #718096;
  font-size: 10px;
  line-height: 1.25;
}

.summary-card,
.panel {
  border: 1px solid #e8edf4;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 5px 18px rgb(29 50 84 / 3%);
}

.summary-card {
  display: block;
  min-height: 142px;
  padding: 19px 20px 17px;
  color: inherit;
  text-decoration: none;
  cursor: pointer;
  transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease;
}

.summary-card:hover {
  border-color: #d8def0;
  box-shadow: 0 10px 24px rgb(29 50 84 / 9%);
  color: inherit;
  transform: translateY(-2px);
}

.summary-card:focus-visible {
  outline: 3px solid rgb(53 102 223 / 35%);
  outline-offset: 3px;
}

.card-topline {
  justify-content: space-between;
}

.card-icon,
.panel-icon {
  display: grid;
  width: 38px;
  height: 38px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 11px;
}

.card-icon svg {
  width: 19px;
  height: 19px;
}

.card-caption {
  color: #98a3b3;
  font-size: 11px;
  font-weight: 550;
}

.card-value {
  margin: 15px 0 3px;
  color: #18243a;
  font-size: 27px;
  font-weight: 720;
  line-height: 1;
  letter-spacing: -0.04em;
}

.summary-card h2 {
  margin: 7px 0 0;
  color: #728096;
  font-size: 12px;
  font-weight: 550;
}

.tone-blue {
  background: #edf3ff;
  color: #3566df;
}

.tone-teal {
  background: #e9f8f5;
  color: #159b87;
}

.tone-amber {
  background: #fff5e6;
  color: #dc9228;
}

.tone-violet {
  background: #f2efff;
  color: #8062df;
}

.content-grid {
  grid-template-columns: minmax(0, 1.8fr) minmax(300px, 0.9fr);
  align-items: start;
}

.panel {
  min-width: 0;
  padding: 22px;
}

.panel-heading {
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.panel-heading .eyebrow {
  margin-bottom: 5px;
}

.panel-heading h2 {
  font-size: 18px;
  font-weight: 700;
}

.text-link,
.all-orders-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #315ed0;
  font-size: 12px;
  font-weight: 650;
  text-decoration: none;
  white-space: nowrap;
}

.text-link:hover,
.all-orders-link:hover {
  color: #1748c6;
}

.text-link svg {
  width: 14px;
  height: 14px;
}

.table-scroll {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

th {
  padding: 0 12px 12px;
  border-bottom: 1px solid #edf0f5;
  color: #98a3b3;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  white-space: nowrap;
}

th:first-child,
td:first-child {
  padding-left: 2px;
}

td {
  padding: 14px 12px;
  border-bottom: 1px solid #f0f2f6;
  color: #59677c;
  font-size: 12px;
  white-space: nowrap;
}

tbody tr:last-child td {
  border-bottom: 0;
}

.patient-link {
  display: block;
  max-width: 175px;
  overflow: hidden;
  color: #27364d;
  font-size: 12px;
  font-weight: 650;
  text-decoration: none;
  text-overflow: ellipsis;
}

.patient-link:hover {
  color: #315ed0;
}

.order-id,
.appointment-time {
  display: block;
  margin-top: 4px;
  color: #98a3b3;
  font-size: 10px;
}

.appointment-date {
  color: #45546a;
  font-weight: 600;
}

.amount-cell {
  color: #27364d;
  font-weight: 650;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 8px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 650;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.status-blue {
  background: #edf3ff;
  color: #3566df;
}

.status-amber {
  background: #fff5e6;
  color: #ca8120;
}

.status-violet {
  background: #f2efff;
  color: #7455d3;
}

.status-teal {
  background: #e9f8f5;
  color: #138c7b;
}

.status-green {
  background: #eaf7ed;
  color: #2e8b4b;
}

.status-red {
  background: #fff0ef;
  color: #c34f49;
}

.status-gray {
  background: #f0f2f5;
  color: #68778c;
}

.table-state {
  display: flex;
  min-height: 220px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #8290a4;
  font-size: 12px;
}

.empty-state {
  flex-direction: column;
  gap: 7px;
}

.empty-state strong {
  margin-top: 4px;
  color: #46556b;
  font-size: 13px;
}

.empty-icon {
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  border-radius: 50%;
  background: #f1f5fb;
  color: #7c8aa0;
}

.empty-icon svg {
  width: 19px;
  height: 19px;
}

.loader {
  width: 16px;
  height: 16px;
  border: 2px solid #dfe6f0;
  border-top-color: #315ed0;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.refresh-indicator {
  padding-top: 10px;
  color: #8290a4;
  font-size: 10px;
  text-align: right;
}

.panel-icon {
  width: 34px;
  height: 34px;
  background: #edf3ff;
  color: #3566df;
}

.pipeline-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 0 18px;
  border-top: 1px solid #f0f2f6;
  color: #78869a;
  font-size: 12px;
}

.pipeline-total strong {
  color: #25334a;
  font-size: 17px;
}

.pipeline-list {
  display: grid;
  gap: 17px;
}

.pipeline-label {
  justify-content: space-between;
  margin-bottom: 8px;
  color: #66758a;
  font-size: 11px;
}

.pipeline-label strong {
  color: #34435a;
  font-size: 11px;
}

.pipeline-track {
  height: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: #f0f2f6;
}

.pipeline-track span {
  display: block;
  height: 100%;
  min-width: 0;
  border-radius: inherit;
  transition: width 250ms ease;
}

.bar-blue {
  background: #4a75e8;
}

.bar-amber {
  background: #e6a23c;
}

.bar-teal {
  background: #25a995;
}

.bar-violet {
  background: #8c70e5;
}

.all-orders-link {
  justify-content: space-between;
  width: 100%;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #f0f2f6;
}

.error-banner {
  display: flex;
  max-width: 1440px;
  align-items: center;
  gap: 10px;
  margin: 0 auto 18px;
  padding: 12px 14px;
  border: 1px solid #f4c9c5;
  border-radius: 10px;
  background: #fff5f4;
  color: #a4413b;
  font-size: 12px;
}

.error-banner span {
  flex: 1;
}

.error-banner button {
  border: 0;
  background: transparent;
  color: #a4413b;
  cursor: pointer;
  font: inherit;
  font-weight: 700;
}

.dashboard-footer {
  max-width: 1440px;
  gap: 8px;
  margin: 20px auto 0;
  color: #98a3b3;
  font-size: 10px;
}

.dashboard-footer svg {
  width: 13px;
  height: 13px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 1000px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .content-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .dashboard {
    padding: 26px 16px 22px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
    margin-bottom: 22px;
  }

  .header-actions {
    width: 100%;
    flex-wrap: wrap;
  }

  .today-label {
    width: 100%;
    margin: 0 0 4px;
  }

  .summary-grid {
    gap: 12px;
  }

  .summary-card {
    min-height: 132px;
    padding: 15px;
  }

  .card-caption {
    font-size: 10px;
  }

  .card-value {
    font-size: 24px;
  }

  .panel {
    padding: 17px 14px;
  }
}

.dashboard {
  padding: 18px clamp(16px, 2.5vw, 30px) 24px;
  background: #f7f6fb;
  color: #211d35;
}

.welcome-banner {
  position: relative;
  display: flex;
  min-height: 210px;
  max-width: 1440px;
  align-items: center;
  justify-content: space-between;
  gap: 28px;
  overflow: hidden;
  margin: 0 auto 15px;
  padding: 24px 24px 44px;
  border-radius: 14px;
  background: linear-gradient(112deg, #4a3e91 0%, #87418f 51%, #dc3695 100%);
  box-shadow: 0 7px 16px rgb(81 48 125 / 15%);
  color: #fff;
}

.welcome-banner::after {
  position: absolute;
  top: -82px;
  right: -38px;
  width: 190px;
  height: 190px;
  border-radius: 50%;
  background: rgb(255 255 255 / 8%);
  content: '';
  pointer-events: none;
}

.welcome-copy,
.welcome-profile,
.welcome-footer {
  position: relative;
  z-index: 1;
}

.welcome-tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 12px;
  padding: 7px 11px;
  border: 1px solid rgb(255 255 255 / 22%);
  border-radius: 999px;
  background: rgb(255 255 255 / 12%);
  color: #fff;
  font-size: 9px;
  font-weight: 750;
}

.welcome-tag span,
.profile-live i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #44ebc5;
}

.welcome-copy h1 {
  margin: 0;
  color: #fff;
  font-size: 24px;
  font-weight: 730;
  line-height: 1.2;
}

.welcome-copy h1 strong {
  color: #ffd5ec;
  font-weight: 760;
}

.welcome-description {
  margin: 7px 0 15px;
  color: rgb(255 255 255 / 79%);
  font-size: 12px;
}

.welcome-actions {
  display: flex;
  gap: 8px;
}

.welcome-actions .button {
  min-height: 37px;
  padding: 0 12px;
  font-size: 11px;
}

.welcome-actions svg {
  width: 14px;
  height: 14px;
}

.button-light {
  background: #fff;
  color: #51418f;
}

.button-light:hover {
  background: #f5efff;
}

.button-outline {
  border-color: rgb(255 255 255 / 38%);
  background: rgb(255 255 255 / 10%);
  color: #fff;
}

.button-outline:hover {
  background: rgb(255 255 255 / 19%);
}

.welcome-profile {
  display: flex;
  width: min(340px, 38%);
  min-height: 91px;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid rgb(255 255 255 / 45%);
  border-radius: 11px;
  background: rgb(255 255 255 / 94%);
  color: #241e3c;
  box-shadow: 0 8px 20px rgb(44 24 74 / 12%);
}

.profile-mark {
  display: grid;
  width: 48px;
  height: 48px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 10px;
  background: linear-gradient(135deg, #55418e, #d33b98);
  color: #fff;
  font-size: 19px;
  font-weight: 750;
}

.profile-copy {
  display: grid;
  min-width: 0;
  gap: 4px;
}

.profile-kicker {
  color: #d33b98;
  font-size: 8px;
  font-weight: 750;
}

.profile-copy strong {
  color: #211d35;
  font-size: 12px;
}

.profile-copy>span:last-child {
  color: #778096;
  font-size: 10px;
}

.profile-live {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-left: auto;
  color: #667388;
  font-size: 9px;
}

.profile-live i {
  width: 6px;
  height: 6px;
  background: #16b98d;
}

.welcome-footer {
  position: absolute;
  right: 24px;
  bottom: 0;
  left: 24px;
  display: flex;
  min-height: 34px;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid rgb(255 255 255 / 22%);
  color: rgb(255 255 255 / 80%);
  font-size: 9px;
}

.summary-section {
  max-width: 1440px;
  margin: 0 auto 16px;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 10px;
}

.section-heading .eyebrow {
  margin-bottom: 3px;
  color: #d23b96;
  font-size: 9px;
}

.section-heading h2 {
  margin: 0;
  color: #211d35;
  font-size: 16px;
  font-weight: 720;
}

.button {
  min-height: 36px;
  padding: 0 12px;
  border-radius: 8px;
  font-size: 11px;
}

.button-secondary {
  border-color: #e9e5f1;
  color: #51418f;
}

.button-secondary:hover {
  border-color: #d7c8e8;
  background: #fcfaff;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.summary-card,
.panel {
  border: 1px solid #eae6f0;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 2px 5px rgb(47 34 78 / 4%);
}

.summary-card {
  position: relative;
  display: flex;
  min-height: 96px;
  align-items: center;
  gap: 12px;
  padding: 14px;
}

.card-icon {
  width: 36px;
  height: 36px;
  border-radius: 9px;
}

.card-icon svg {
  width: 17px;
  height: 17px;
}

.card-content {
  min-width: 0;
}

.summary-card h3 {
  margin: 0;
  color: #29233f;
  font-size: 11px;
  font-weight: 680;
}

.card-value {
  margin: 5px 0 2px;
  color: #241e3c;
  font-size: 23px;
  font-weight: 730;
  line-height: 1;
}

.card-caption {
  color: #788297;
  font-size: 10px;
}

.card-arrow {
  position: absolute;
  top: 12px;
  right: 12px;
  color: #c5bfd0;
}

.card-arrow svg {
  width: 13px;
  height: 13px;
}

.tone-blue {
  background: #f1edfb;
  color: #6751a3;
}

.tone-teal {
  background: #e8faf4;
  color: #138c70;
}

.tone-amber {
  background: #fff5e9;
  color: #d98227;
}

.tone-violet {
  background: #fff0f8;
  color: #d83a91;
}

.company-chart-section {
  max-width: 1440px;
  margin: 0 auto 18px;
}

.chart-section-heading {
  margin-bottom: 12px;
}

.chart-company-count {
  color: #7e788b;
  font-size: 10px;
}

.company-chart-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 12px;
}

.company-chart-panel {
  min-width: 0;
  padding: 14px 14px 8px;
  border: 1px solid #eae6f0;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 2px 5px rgb(47 34 78 / 4%);
}

.chart-panel-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}

.chart-panel-heading h3 {
  margin: 0;
  overflow: hidden;
  color: #29233f;
  font-size: 12px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chart-panel-heading span {
  flex: 0 0 auto;
  color: #7e788b;
  font-size: 10px;
}

.chart-canvas-wrap {
  position: relative;
  height: 245px;
}

.chart-loading {
  display: grid;
  min-height: 180px;
  place-items: center;
  color: #7e788b;
  font-size: 12px;
}

.orders-grid {
  display: grid;
  max-width: 1440px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 14px;
  margin: 0 auto;
}

.orders-grid-technician {
  grid-template-columns: 1fr;
}

.content-grid {
  grid-template-columns: minmax(0, 1.75fr) minmax(270px, 0.85fr);
  gap: 14px;
}

.panel {
  padding: 17px;
}

.panel-heading {
  margin-bottom: 15px;
}

.panel-heading h2 {
  color: #211d35;
  font-size: 16px;
  font-weight: 720;
}

.panel-heading .eyebrow {
  margin-bottom: 3px;
  color: #d23b96;
  font-size: 9px;
}

.panel-subtitle {
  margin: 4px 0 0;
  color: #8790a1;
  font-size: 10px;
}

.text-link,
.all-orders-link {
  color: #674d9a;
  font-size: 10px;
}

.text-link:hover,
.all-orders-link:hover {
  color: #d33b96;
}

td {
  color: #514b61;
  font-size: 11px;
}

.patient-link,
.amount-cell {
  color: #39344b;
}

.appointment-date {
  color: #514b61;
}

.panel-icon {
  background: #f1edfb;
  color: #6751a3;
}

.loader {
  border-top-color: #d33b96;
}

.bar-blue {
  background: #7259ae;
}

.bar-violet {
  background: #d33b96;
}

.dashboard-footer {
  margin-top: 14px;
  color: #8a8795;
}

.footer-date {
  margin-left: auto;
}

@media (max-width: 1000px) {
  .orders-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .dashboard {
    padding: 14px 12px 20px;
  }

  .welcome-banner {
    min-height: 0;
    align-items: stretch;
    flex-direction: column;
    gap: 14px;
    padding: 19px 16px 46px;
  }

  .welcome-copy h1 {
    font-size: 21px;
  }

  .welcome-profile {
    width: 100%;
    min-height: 75px;
    padding: 10px 12px;
  }

  .welcome-footer {
    right: 15px;
    left: 15px;
    font-size: 8px;
  }

  .welcome-footer span:first-child {
    max-width: 70%;
  }

  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }

  .summary-card {
    min-height: 86px;
    gap: 9px;
    padding: 10px;
  }

  .card-icon {
    width: 31px;
    height: 31px;
  }

  .summary-card h3 {
    max-width: 120px;
    font-size: 10px;
  }

  .card-value {
    font-size: 21px;
  }

  .dashboard-footer {
    align-items: flex-start;
    flex-wrap: wrap;
  }

  .company-chart-grid {
    grid-template-columns: 1fr;
  }

  .chart-canvas-wrap {
    height: 225px;
  }

  .footer-date {
    margin-left: 21px;
  }
}

.dashboard.theme-dark {
  background: #171922;
  color: #e7e5ee;
}

.theme-dark .summary-card,
.theme-dark .panel,
.theme-dark .company-chart-panel {
  border-color: #383845;
  background: #232430;
  box-shadow: 0 2px 6px rgb(0 0 0 / 14%);
}

.theme-dark .welcome-profile,
.theme-dark .technician-company-card {
  border-color: #383845;
  background: #232430;
  color: #e7e5ee;
  box-shadow: 0 2px 6px rgb(0 0 0 / 14%);
}

.theme-dark .profile-copy strong,
.theme-dark .technician-company-heading h3,
.theme-dark .technician-metrics strong {
  color: #f0eef6;
}

.theme-dark .profile-copy > span:last-child,
.theme-dark .profile-live,
.theme-dark .technician-company-heading span:not(.company-avatar),
.theme-dark .technician-metrics span,
.theme-dark .chart-company-count,
.theme-dark .chart-panel-heading span,
.theme-dark .chart-loading {
  color: #aaa7b8;
}

.theme-dark .company-avatar,
.theme-dark .panel-icon {
  background: #30313f;
  color: #aeb8ff;
}

.theme-dark .technician-badge {
  border-color: #4a4260;
  background: #302a42;
  color: #d8c6ff;
}

.theme-dark .error-banner {
  border-color: #6b3d45;
  background: #38252d;
  color: #ffb6b8;
}

.theme-dark .error-banner button {
  color: #ffc2c4;
}

.theme-dark .empty-state strong {
  color: #e1deea;
}

.theme-dark .empty-icon {
  background: #30313f;
  color: #c3bfd0;
}

.theme-dark .loader {
  border-color: #454557;
  border-top-color: #d33b98;
}

.theme-dark .status-blue {
  background: #26355b;
  color: #a9c0ff;
}

.theme-dark .status-amber {
  background: #4b3820;
  color: #ffd18a;
}

.theme-dark .status-violet {
  background: #3b315d;
  color: #d0baff;
}

.theme-dark .status-teal,
.theme-dark .status-green {
  background: #203f3c;
  color: #8ce4ce;
}

.theme-dark .status-red {
  background: #4b2930;
  color: #ffb1b1;
}

.theme-dark .status-gray {
  background: #363741;
  color: #c3c1cc;
}

.theme-dark .section-heading h2,
.theme-dark .panel-heading h2,
.theme-dark .summary-card h3,
.theme-dark .chart-panel-heading h3,
.theme-dark .card-value,
.theme-dark .pipeline-total strong,
.theme-dark .pipeline-label strong,
.theme-dark .patient-link,
.theme-dark .amount-cell {
  color: #f0eef6;
}

.theme-dark .panel-subtitle,
.theme-dark .card-caption,
.theme-dark .pipeline-total,
.theme-dark .pipeline-label,
.theme-dark .dashboard-footer,
.theme-dark .order-id,
.theme-dark .appointment-time {
  color: #aaa7b8;
}

.theme-dark th {
  border-color: #383845;
  color: #aaa7b8;
}

.theme-dark td {
  border-color: #343441;
  color: #d3d0de;
}

.theme-dark .appointment-date {
  color: #e1deea;
}

.theme-dark .pipeline-total,
.theme-dark .pipeline-track,
.theme-dark .all-orders-link {
  border-color: #383845;
}

.theme-dark .pipeline-track {
  background: #383845;
}

.theme-dark .button-secondary {
  border-color: #444252;
  background: #292a38;
  color: #e7e3f1;
}

.theme-dark .text-link,
.theme-dark .all-orders-link {
  color: #e7a6d0;
}

.theme-dark .table-state,
.theme-dark .refresh-indicator {
  color: #aaa7b8;
}

.theme-dark .empty-icon {
  background: #30313f;
  color: #c3bfd0;
}
</style>
