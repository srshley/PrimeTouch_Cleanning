/* ============================================================
   PRIMETOUCH CLEANING — DASHBOARD MODULES
   index.js / client.js / admin.js / agent.js (combined)
   ============================================================ */

'use strict';

// ════════════════════════════════════════════════════════════
// DASHBOARD CORE  (dashboard/index.js)
// ════════════════════════════════════════════════════════════
const Dashboard = (() => {
  let currentView = 'overview';

  function init() {
    if (!Auth.requireAuth()) return;
    const user = Auth.getUser();

    // Populate user info in sidebar
    document.querySelectorAll('.sidebar-user-name').forEach(el => el.textContent = user.name || user.email);
    document.querySelectorAll('.sidebar-user-role').forEach(el => el.textContent = user.role);

    // Route to role-specific dashboard
    switch (user.role) {
      case 'admin': AdminDash.init(); break;
      case 'agent': AgentDash.init(); break;
      default:      ClientDash.init(); break;
    }

    initSidebar();
    initTopbar();
    initCalendar();
  }

  function initSidebar() {
    // Mobile sidebar toggle
    const menuBtn   = document.getElementById('sidebar-toggle');
    const sidebar   = document.querySelector('.sidebar');
    const overlay   = document.querySelector('.sidebar-overlay');

    menuBtn?.addEventListener('click', () => {
      sidebar?.classList.toggle('open');
      overlay?.classList.toggle('show');
    });
    overlay?.addEventListener('click', () => {
      sidebar?.classList.remove('open');
      overlay?.classList.remove('show');
    });

    // Sidebar navigation
    document.querySelectorAll('.sidebar-link[data-view]').forEach(link => {
      link.addEventListener('click', () => {
        const view = link.dataset.view;
        navigateTo(view);
        // Close mobile sidebar
        sidebar?.classList.remove('open');
        overlay?.classList.remove('show');
      });
    });
  }

  function navigateTo(view) {
    currentView = view;
    // Update active sidebar link
    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
    document.querySelector(`.sidebar-link[data-view="${view}"]`)?.classList.add('active');
    // Show/hide panels
    document.querySelectorAll('[data-panel]').forEach(p => p.classList.add('hidden'));
    document.querySelector(`[data-panel="${view}"]`)?.classList.remove('hidden');
    // Update topbar title
    const title = document.querySelector('.topbar-title');
    if (title) {
      const link = document.querySelector(`.sidebar-link[data-view="${view}"]`);
      title.textContent = link?.querySelector('.sidebar-link-text')?.textContent || view;
    }
    // Hash
    history.replaceState(null, '', `#${view}`);
  }

  function initTopbar() {
    // Notifications dropdown
    document.querySelector('.notif-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = document.getElementById('notif-menu');
      menu?.classList.toggle('hidden');
    });

    // Search
    const searchInput = document.querySelector('.topbar-search input');
    if (searchInput) {
      searchInput.addEventListener('input', App.debounce((e) => {
        const q = e.target.value.trim().toLowerCase();
        if (q.length < 2) return;
        console.log('Searching dashboard for:', q);
      }, 300));
    }
  }

  function initCalendar() {
    const cal = document.getElementById('mini-cal');
    if (!cal) return;
    let current = new Date();
    renderCalendar(cal, current);
    cal.querySelector('.cal-prev')?.addEventListener('click', () => {
      current = new Date(current.getFullYear(), current.getMonth() - 1, 1);
      renderCalendar(cal, current);
    });
    cal.querySelector('.cal-next')?.addEventListener('click', () => {
      current = new Date(current.getFullYear(), current.getMonth() + 1, 1);
      renderCalendar(cal, current);
    });
  }

  function renderCalendar(container, date) {
    const year = date.getFullYear(), month = date.getMonth();
    const today = new Date();
    const firstDay  = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const days = ['Su','Mo','Tu','We','Th','Fr','Sa'];

    const grid = container.querySelector('.cal-grid');
    if (!grid) return;

    container.querySelector('.cal-month-year').textContent = `${months[month]} ${year}`;

    let html = days.map(d => `<div class="cal-day-label">${d}</div>`).join('');
    for (let i = 0; i < firstDay; i++) html += `<div class="cal-day other-month"></div>`;
    for (let d = 1; d <= daysInMonth; d++) {
      const isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
      const booked  = [5, 12, 18, 22, 25].includes(d);
      html += `<div class="cal-day ${isToday ? 'today' : ''} ${booked ? 'booked' : ''}" data-day="${d}">${d}</div>`;
    }
    grid.innerHTML = html;
  }

  // Navigate via hash on load
  function handleHash() {
    const hash = window.location.hash.replace('#', '') || 'overview';
    navigateTo(hash);
  }

  window.addEventListener('hashchange', () => navigateTo(window.location.hash.replace('#', '')));
  document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.dash-shell')) {
      init();
      handleHash();
    }
  });

  return { init, navigateTo };
})();


// ════════════════════════════════════════════════════════════
// CLIENT DASHBOARD  (dashboard/client.js)
// ════════════════════════════════════════════════════════════
const ClientDash = (() => {
  const demoBookings = [
    { ref: 'PT8A2B3C4D', service: 'Premium Home Cleaning', date: '2024-12-28', time: '09:00', status: 'confirmed',  total: 195.50, agent: 'Maria J.' },
    { ref: 'PT5E6F7G8H', service: 'Deep Clean Package',    date: '2024-12-15', time: '10:00', status: 'completed',  total: 214.30, agent: 'James R.' },
    { ref: 'PT1I2J3K4L', service: 'Standard Home Cleaning',date: '2024-11-30', time: '14:00', status: 'completed',  total: 98.75,  agent: 'Sofia L.' },
    { ref: 'PT9M0N1O2P', service: 'Eco-Green Cleaning',    date: '2025-01-10', time: '11:00', status: 'pending',    total: 147.10, agent: 'TBD' }
  ];

  function init() {
    renderKPIs();
    renderRecentBookings();
    renderUpcomingBooking();
  }

  function renderKPIs() {
    const kpiData = [
      { icon: '📅', value: 4,   label: 'Total Bookings', change: '+2', up: true },
      { icon: '✅', value: 2,   label: 'Completed',      change: '+1', up: true },
      { icon: '⏳', value: 2,   label: 'Upcoming',       change: '0',  up: null },
      { icon: '⭐', value: 4.9, label: 'Avg Rating',      change: '↑',  up: true }
    ];

    const grid = document.getElementById('client-kpi-grid');
    if (!grid) return;
    grid.innerHTML = kpiData.map(k => `
      <div class="kpi-card">
        <div class="kpi-icon">${k.icon}</div>
        <div class="kpi-value">${k.value}</div>
        <div class="kpi-label">${k.label}</div>
        ${k.up !== null ? `<div class="kpi-change ${k.up ? 'up' : 'down'}">${k.up ? '↑' : '↓'} ${k.change}</div>` : ''}
      </div>
    `).join('');
  }

  function renderRecentBookings() {
    const table = document.getElementById('client-bookings-table');
    if (!table) return;
    table.innerHTML = `
      <div class="table-wrapper">
        <table class="table">
          <thead><tr>
            <th>Reference</th><th>Service</th><th>Date</th><th>Agent</th><th>Status</th><th>Total</th><th class="col-actions">Actions</th>
          </tr></thead>
          <tbody>
            ${demoBookings.map(b => `
              <tr>
                <td><code class="mono">${b.ref}</code></td>
                <td style="font-weight:500">${b.service}</td>
                <td>${App.formatDate(b.date, { month:'short', day:'numeric', year:'numeric' })} · ${App.formatTime(b.time)}</td>
                <td>${b.agent}</td>
                <td><span class="booking-status status-${b.status}">${b.status.replace('_',' ')}</span></td>
                <td style="font-weight:600;color:var(--gold)">${App.formatCurrency(b.total)}</td>
                <td class="col-actions">
                  <div style="display:flex;gap:6px;justify-content:flex-end">
                    <button class="btn btn-ghost btn-sm" onclick="ClientDash.viewBooking('${b.ref}')">View</button>
                    ${b.status === 'completed' ? `<button class="btn btn-outline-gold btn-sm" onclick="ClientDash.leaveReview('${b.ref}')">Review</button>` : ''}
                    ${b.status === 'pending' || b.status === 'confirmed' ? `<button class="btn btn-danger btn-sm" onclick="ClientDash.cancelBooking('${b.ref}')">Cancel</button>` : ''}
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderUpcomingBooking() {
    const upcoming = demoBookings.find(b => ['pending','confirmed'].includes(b.status));
    const el = document.getElementById('upcoming-booking');
    if (!el || !upcoming) return;
    el.innerHTML = `
      <div style="display:flex;gap:var(--space-md);align-items:flex-start;flex-wrap:wrap">
        <div style="flex:1">
          <div class="eyebrow" style="color:var(--gold);font-size:0.7rem;letter-spacing:0.15em;text-transform:uppercase;margin-bottom:6px">Next Appointment</div>
          <h3 style="font-size:1.4rem;margin-bottom:4px">${upcoming.service}</h3>
          <div class="body-sm text-secondary">${App.formatDate(upcoming.date)} · ${App.formatTime(upcoming.time)}</div>
          <div style="margin-top:10px"><span class="booking-status status-${upcoming.status}">${upcoming.status}</span></div>
        </div>
        <div style="text-align:right">
          <div style="font-family:'Cormorant Garamond',serif;font-size:2rem;font-weight:700;color:var(--gold)">${App.formatCurrency(upcoming.total)}</div>
          <div style="display:flex;gap:8px;margin-top:8px;justify-content:flex-end">
            <button class="btn btn-outline btn-sm" onclick="ClientDash.rescheduleBooking('${upcoming.ref}')">Reschedule</button>
            <button class="btn btn-gold btn-sm" onclick="ClientDash.viewBooking('${upcoming.ref}')">View Details</button>
          </div>
        </div>
      </div>
    `;
  }

  function viewBooking(ref) {
    App.toast(`Opening booking ${ref}...`, 'info');
    App.openModal('booking-detail-modal');
  }

  function cancelBooking(ref) {
    if (!confirm(`Cancel booking ${ref}? This cannot be undone.`)) return;
    App.toast(`Booking ${ref} cancellation request submitted.`, 'warning');
  }

  function rescheduleBooking(ref) {
    App.toast('Reschedule feature coming soon.', 'info');
  }

  function leaveReview(ref) {
    App.openModal('review-modal');
  }

  return { init, viewBooking, cancelBooking, rescheduleBooking, leaveReview };
})();


// ════════════════════════════════════════════════════════════
// ADMIN DASHBOARD  (dashboard/admin.js)
// ════════════════════════════════════════════════════════════
const AdminDash = (() => {
  const demoStats = {
    revenue:    48750.00,
    bookings:   183,
    clients:    94,
    agents:     12,
    completed:  165,
    pending:    18,
    avgRating:  4.87,
    growth:     23.4
  };

  const recentBookings = [
    { ref:'PT1A2B', client:'Emily Carter',  service:'Deep Clean',    date:'2024-12-27', status:'confirmed',  total: 214.30 },
    { ref:'PT3C4D', client:'Marcus Webb',   service:'Premium Home',  date:'2024-12-27', status:'in_progress',total: 195.50 },
    { ref:'PT5E6F', client:'Priya Sharma',  service:'Move-Out',      date:'2024-12-26', status:'completed',  total: 268.90 },
    { ref:'PT7G8H', client:'James O\'Brien',service:'Office Clean',  date:'2024-12-26', status:'pending',    total: 340.00 },
    { ref:'PT9I0J', client:'Lena Torres',   service:'Eco-Green',     date:'2024-12-25', status:'cancelled',  total: 147.10 }
  ];

  function init() {
    renderAdminKPIs();
    renderBookingsTable();
    renderRevenueChart();
    renderActivityFeed();
    renderAgentList();
    Auth.requireRole('admin');
  }

  function renderAdminKPIs() {
    const grid = document.getElementById('admin-kpi-grid');
    if (!grid) return;
    const kpis = [
      { icon:'💰', value: App.formatCurrency(demoStats.revenue), label:'Monthly Revenue', change:'+23%', up:true },
      { icon:'📋', value: demoStats.bookings,  label:'Total Bookings', change:'+18%', up:true },
      { icon:'👥', value: demoStats.clients,   label:'Active Clients', change:'+12%', up:true },
      { icon:'⭐', value: demoStats.avgRating, label:'Avg Rating',     change:'+0.2', up:true }
    ];
    grid.innerHTML = kpis.map(k => `
      <div class="kpi-card">
        <div class="kpi-icon">${k.icon}</div>
        <div class="kpi-value">${k.value}</div>
        <div class="kpi-label">${k.label}</div>
        <div class="kpi-change ${k.up ? 'up' : 'down'}">${k.up ? '↑' : '↓'} ${k.change} vs last month</div>
      </div>
    `).join('');
  }

  function renderBookingsTable() {
    const el = document.getElementById('admin-bookings-table');
    if (!el) return;
    el.innerHTML = `
      <div class="table-wrapper">
        <table class="table">
          <thead><tr>
            <th>Ref</th><th>Client</th><th>Service</th><th>Date</th><th>Status</th><th>Total</th><th class="col-actions">Actions</th>
          </tr></thead>
          <tbody>
            ${recentBookings.map(b => `<tr>
              <td><code class="mono">${b.ref}</code></td>
              <td style="font-weight:500">${b.client}</td>
              <td>${b.service}</td>
              <td>${App.formatDate(b.date, {month:'short',day:'numeric'})}</td>
              <td><span class="booking-status status-${b.status}">${b.status.replace('_',' ')}</span></td>
              <td style="font-weight:600">${App.formatCurrency(b.total)}</td>
              <td class="col-actions">
                <div style="display:flex;gap:6px;justify-content:flex-end">
                  <button class="btn btn-ghost btn-sm" onclick="AdminDash.viewBooking('${b.ref}')">View</button>
                  <button class="btn btn-outline btn-sm" onclick="AdminDash.assignAgent('${b.ref}')">Assign</button>
                </div>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderRevenueChart() {
    const canvas = document.getElementById('revenue-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!window.Chart) {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js';
      script.onload = () => buildChart(canvas);
      document.head.appendChild(script);
    } else {
      buildChart(canvas);
    }
  }

  function buildChart(canvas) {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';
    const textColor = isDark ? '#A8B0CC' : '#8A92B2';

    new Chart(canvas, {
      type: 'line',
      data: {
        labels: ['Jul','Aug','Sep','Oct','Nov','Dec'],
        datasets: [{
          label: 'Revenue',
          data: [28400, 31200, 35800, 39100, 42300, 48750],
          borderColor: '#C9A84C',
          backgroundColor: (ctx) => {
            const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 240);
            g.addColorStop(0, 'rgba(201,168,76,0.25)');
            g.addColorStop(1, 'rgba(201,168,76,0)');
            return g;
          },
          borderWidth: 2.5,
          pointBackgroundColor: '#C9A84C',
          pointRadius: 4,
          tension: 0.4,
          fill: true
        }, {
          label: 'Bookings',
          data: [108, 118, 136, 152, 164, 183],
          borderColor: '#3B82F6',
          backgroundColor: 'transparent',
          borderWidth: 2,
          pointBackgroundColor: '#3B82F6',
          pointRadius: 3,
          tension: 0.4,
          yAxisID: 'y1'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { color: textColor, usePointStyle: true, boxWidth: 8 } },
          tooltip: {
            backgroundColor: isDark ? '#111830' : '#fff',
            borderColor: isDark ? '#1E2645' : '#E2E5F0',
            borderWidth: 1,
            titleColor: isDark ? '#F0F2FF' : '#0A0E27',
            bodyColor: textColor,
            callbacks: {
              label: ctx => ctx.datasetIndex === 0
                ? ` Revenue: ${App.formatCurrency(ctx.raw)}`
                : ` Bookings: ${ctx.raw}`
            }
          }
        },
        scales: {
          x:  { grid: { color: gridColor }, ticks: { color: textColor } },
          y:  { grid: { color: gridColor }, ticks: { color: textColor, callback: v => App.formatCurrency(v) }, position:'left' },
          y1: { grid: { drawOnChartArea: false }, ticks: { color: '#3B82F6' }, position:'right' }
        }
      }
    });
  }

  function renderActivityFeed() {
    const el = document.getElementById('activity-feed');
    if (!el) return;
    const activities = [
      { text: 'New booking by Emily Carter — Deep Clean Package', time: '5 min ago' },
      { text: 'Marcus Webb\'s cleaning in progress (Maria J.)',    time: '32 min ago' },
      { text: 'Payment received: $268.90 from Priya Sharma',      time: '1 hr ago' },
      { text: 'Agent Sofia L. completed Move-Out clean',           time: '2 hrs ago' },
      { text: 'New 5-star review from David Kim',                  time: '3 hrs ago' },
    ];
    el.innerHTML = `
      <div class="activity-feed">
        ${activities.map(a => `
          <div class="activity-item">
            <div class="activity-dot"></div>
            <div class="activity-line"></div>
            <div class="activity-content">
              <div class="activity-text">${a.text}</div>
              <div class="activity-time">${a.time}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderAgentList() {
    const el = document.getElementById('agent-list');
    if (!el) return;
    const agents = [
      { name:'Maria Johnson',  initials:'MJ', jobs:18, rating:4.9, status:'available' },
      { name:'James Rivera',   initials:'JR', jobs:22, rating:4.8, status:'busy' },
      { name:'Sofia Leal',     initials:'SL', jobs:15, rating:5.0, status:'available' },
      { name:'David Kim',      initials:'DK', jobs:20, rating:4.7, status:'off' }
    ];
    el.innerHTML = agents.map(a => `
      <div class="agent-card">
        <div class="agent-avatar">${a.initials}</div>
        <div class="agent-info">
          <div class="agent-name">${a.name}</div>
          <div class="agent-role">${a.jobs} jobs this month</div>
          <div class="agent-rating">⭐ ${a.rating}</div>
        </div>
        <span class="badge ${a.status === 'available' ? 'badge-success' : a.status === 'busy' ? 'badge-warning' : 'badge-danger'}">
          ${a.status}
        </span>
      </div>
    `).join('');
  }

  function viewBooking(ref)   { App.toast(`Viewing ${ref}`, 'info'); }
  function assignAgent(ref)   { App.toast(`Assign agent to ${ref}`, 'info'); }
  function exportReport()     {
    App.toast('Report export started...', 'success');
    // In production: generate CSV/PDF report
  }
  function manageSettings()   { Dashboard.navigateTo('settings'); }

  return { init, viewBooking, assignAgent, exportReport, manageSettings };
})();


// ════════════════════════════════════════════════════════════
// AGENT DASHBOARD  (dashboard/agent.js)
// ════════════════════════════════════════════════════════════
const AgentDash = (() => {
  const todayJobs = [
    { ref:'PT1A2B', client:'Emily Carter',  address:'123 Oak St, Miami FL', time:'09:00', service:'Premium Home', status:'in_progress', notes:'Front door code: 1234' },
    { ref:'PT3C4D', client:'Jason Patel',   address:'456 Pine Ave, Miami FL',time:'13:00', service:'Deep Clean',   status:'confirmed',   notes:'' },
    { ref:'PT5E6F', client:'Ana Morales',   address:'789 Elm Rd, Miami FL', time:'16:30', service:'Eco-Green',    status:'confirmed',   notes:'Has two cats' }
  ];

  function init() {
    Auth.requireRole('agent');
    renderAgentKPIs();
    renderTodayJobs();
    renderWeekSchedule();
  }

  function renderAgentKPIs() {
    const grid = document.getElementById('agent-kpi-grid');
    if (!grid) return;
    grid.innerHTML = `
      <div class="kpi-card">
        <div class="kpi-icon">📅</div>
        <div class="kpi-value">3</div>
        <div class="kpi-label">Jobs Today</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon">✅</div>
        <div class="kpi-value">18</div>
        <div class="kpi-label">This Month</div>
        <div class="kpi-change up">↑ +4</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon">⭐</div>
        <div class="kpi-value">4.9</div>
        <div class="kpi-label">Rating</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon">💰</div>
        <div class="kpi-value">$1,840</div>
        <div class="kpi-label">Earned This Month</div>
      </div>
    `;
  }

  function renderTodayJobs() {
    const el = document.getElementById('today-jobs');
    if (!el) return;
    el.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:var(--space-md)">
        ${todayJobs.map(job => `
          <div class="card card-flat" style="border-left:3px solid ${job.status === 'in_progress' ? 'var(--gold)' : 'var(--border)'}">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px">
              <div>
                <div style="font-weight:600">${job.client} · <span style="color:var(--text-muted);font-weight:400;font-size:0.9rem">${job.service}</span></div>
                <div style="font-size:0.82rem;color:var(--text-muted);margin-top:3px">📍 ${job.address}</div>
                <div style="font-size:0.82rem;color:var(--text-muted);margin-top:3px">⏰ ${App.formatTime(job.time)}</div>
                ${job.notes ? `<div style="font-size:0.78rem;background:rgba(201,168,76,0.08);border:1px solid rgba(201,168,76,0.2);border-radius:6px;padding:6px 10px;margin-top:8px;color:var(--text-secondary)">📝 ${job.notes}</div>` : ''}
              </div>
              <div style="display:flex;flex-direction:column;gap:8px;align-items:flex-end">
                <span class="booking-status status-${job.status}">${job.status.replace('_',' ')}</span>
                ${job.status === 'in_progress' ? `
                  <button class="btn btn-gold btn-sm" onclick="AgentDash.completeJob('${job.ref}')">Mark Complete</button>
                ` : `
                  <button class="btn btn-outline btn-sm" onclick="AgentDash.startJob('${job.ref}')">Start Job</button>
                `}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderWeekSchedule() {
    const el = document.getElementById('week-schedule');
    if (!el) return;
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const schedule = [3, 2, 3, 1, 2, 0, 0]; // jobs per day
    el.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px">
        ${days.map((d, i) => `
          <div style="text-align:center">
            <div style="font-size:0.7rem;color:var(--text-muted);text-transform:uppercase;margin-bottom:6px">${d}</div>
            <div style="height:60px;background:${schedule[i] > 0 ? 'rgba(201,168,76,0.15)' : 'var(--bg-secondary)'};
                        border:1.5px solid ${schedule[i] > 0 ? 'rgba(201,168,76,0.3)' : 'var(--border)'};
                        border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:0.85rem;font-weight:600;
                        color:${schedule[i] > 0 ? 'var(--gold)' : 'var(--text-muted)'}">
              ${schedule[i] > 0 ? `${schedule[i]} job${schedule[i] > 1 ? 's' : ''}` : '—'}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function startJob(ref) {
    App.toast(`Job ${ref} started. Safe travels!`, 'success');
  }

  function completeJob(ref) {
    App.openModal('complete-job-modal');
  }

  function reportIssue(ref) {
    App.toast('Issue reported to admin.', 'warning');
  }

  return { init, startJob, completeJob, reportIssue };
})();