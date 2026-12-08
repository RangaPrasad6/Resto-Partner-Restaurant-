import { apiPatch, escapeHtml, formatINR, openModal, closeModal, showToast } from '../api.js';

export function renderHomeScreen(ctx) {
  const { state, navigate, refreshState } = ctx;
  const offlineCount = state.outlets.filter((o) => !o.online).length;
  const citiesCount = new Set(state.outlets.map((o) => o.city)).size;
  const activeAlerts = state.alerts.filter((a) => !a.resolved);
  const currentAlert = activeAlerts[0];

  const totalSales = state.outlets.reduce((s, o) => s + o.salesToday, 0);
  const totalOrders = state.outlets.reduce((s, o) => s + o.ordersToday, 0);

  return `
    <div class="navy-hero">
      <div class="navy-top-row">
        <div class="navy-title">${escapeHtml(state.brand.name)}</div>
        <button class="icon-btn" style="color:#fff" data-action="switch-outlet" title="Select Outlet">🏪</button>
      </div>
      <div class="outlet-summary-pill" data-nav="outlets">
        <span>${citiesCount} Cities | ${state.outlets.length} outlets | <span class="text-red-bright">${offlineCount} offline</span> &rsaquo;</span>
      </div>

      <div class="action-grid">
        <button class="action-tile" data-nav="ratings">
          <div class="action-tile-box">⭐<span class="badge-new">NEW</span></div>
          <span class="action-tile-label">Customer Ratings</span>
        </button>
        <button class="action-tile" data-nav="payouts">
          <div class="action-tile-box">👛</div>
          <span class="action-tile-label">Payouts & Finance</span>
        </button>
        <button class="action-tile" data-action="help-centre">
          <div class="action-tile-box">💬</div>
          <span class="action-tile-label">Help Centre</span>
        </button>
        <button class="action-tile" data-nav="orders-past">
          <div class="action-tile-box">🕒</div>
          <span class="action-tile-label">Past Orders</span>
        </button>
        <button class="action-tile" data-nav="ads">
          <div class="action-tile-box">📢</div>
          <span class="action-tile-label">Ads</span>
        </button>
        <button class="action-tile" data-nav="menu">
          <div class="action-tile-box highlight-border">📖<span class="badge-new">NEW</span></div>
          <span class="action-tile-label">Your Menu</span>
        </button>
        <button class="action-tile" data-nav="outlets">
          <div class="action-tile-box">👤</div>
          <span class="action-tile-label">Manage Outlets & Staff</span>
        </button>
        <button class="action-tile" data-nav="discounts">
          <div class="action-tile-box">🏷️</div>
          <span class="action-tile-label">Discounts</span>
        </button>
      </div>
    </div>

    <div class="section-pad">
      <div class="section-heading" style="color:var(--red);">Critical Alerts!</div>
      <div class="section-sub">Things that need your urgent attention</div>

      ${
        currentAlert
          ? `
        <div class="alert-card">
          <div class="alert-icon">!</div>
          <div style="flex:1">
            <div style="font-size:12px;color:var(--text-muted);">${escapeHtml(currentAlert.outletLabel)}</div>
            <div style="font-size:14px;font-weight:700;margin:4px 0 10px;line-height:1.35;">${escapeHtml(currentAlert.message)}</div>
            <button class="btn-orange" style="width:auto;padding:8px 14px;font-size:12px;" data-action="resolve-alert" data-id="${currentAlert.id}">
              ${escapeHtml(currentAlert.cta)}
            </button>
          </div>
        </div>
      `
          : `
        <div class="card" style="margin-top:12px;background:var(--green-soft);border-color:#a7f3d0;">
          <div style="font-weight:700;color:var(--green);font-size:14px;">✓ All critical alerts resolved</div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">Your outlets are operating smoothly.</div>
        </div>
      `
      }

      <div style="margin-top:18px;display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div class="section-heading">Business Overview</div>
          <div class="section-sub">Today across ${state.outlets.length} outlets</div>
        </div>
        <button class="pill-orange-link" data-nav="business-details">View Details &rsaquo;</button>
      </div>

      <div class="card" style="margin-top:10px;">
        <div class="metric-grid-2">
          <div>
            <div style="font-size:12px;color:var(--text-muted);">Total Sales</div>
            <div class="metric-val">${formatINR(totalSales)}</div>
            <div class="metric-green">▲ 25% vs yesterday</div>
          </div>
          <div>
            <div style="font-size:12px;color:var(--text-muted);">Total Orders</div>
            <div class="metric-val">${totalOrders}</div>
            <div class="metric-green">Live &amp; Settled</div>
          </div>
        </div>
      </div>

      <div class="section-heading" style="margin-top:16px;">Newly launched for you</div>
      <div class="card" style="margin-top:10px;background:linear-gradient(135deg,#4f46e5,#9333ea);color:#fff;cursor:pointer;" data-nav="ads">
        <div style="font-size:12px;opacity:0.85;font-weight:600;">SWIGGY ADS SELF-SERVE</div>
        <div style="font-size:16px;font-weight:800;margin:4px 0;">Boost lunch &amp; dinner visibility in 1 tap</div>
        <div style="font-size:12px;opacity:0.9;">Setup Quick Ad Campaign &rarr;</div>
      </div>
    </div>
  `;
}

export function bindHomeScreen(container, ctx) {
  const { state, navigate, refreshState } = ctx;

  container.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', () => {
      const target = el.dataset.nav;
      if (target === 'orders-past') {
        ctx.setOrdersTab('delivered');
        navigate('orders');
      } else {
        navigate(target);
      }
    });
  });

  container.querySelectorAll('[data-action="resolve-alert"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const alert = state.alerts.find((a) => a.id === btn.dataset.id);
      if (!alert) return;
      if (alert.cta === 'RESOLVE ORDERS') {
        navigate('payouts');
        return;
      }
      const outlet = state.outlets.find((o) => o.id === alert.outletId);
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3>Update Outlet Phone Number</h3>
          <button class="icon-btn" id="close-m">✕</button>
        </div>
        <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">${escapeHtml(alert.outletLabel)}</p>
        <input class="form-field" id="new-phone" value="${escapeHtml(outlet?.phone || '+91 98300 11223')}" placeholder="+91 XXXXX XXXXX" />
        <button class="btn-orange" style="margin-top:14px;" id="save-phone">Save Phone Number</button>
      `, () => {
        document.getElementById('close-m').onclick = closeModal;
        document.getElementById('save-phone').onclick = async () => {
          const phone = document.getElementById('new-phone').value.trim();
          if (!phone) return;
          await apiPatch(`/api/outlets/${alert.outletId}`, { phone });
          closeModal();
          showToast('Phone number updated & alert resolved');
          await refreshState();
        };
      });
    });
  });

  const helpBtn = container.querySelector('[data-action="help-centre"]');
  if (helpBtn) {
    helpBtn.addEventListener('click', () => {
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3>Swiggy Partner Help Centre</h3>
          <button class="icon-btn" id="close-m">✕</button>
        </div>
        <div class="card" style="margin-bottom:10px;">
          <div style="font-weight:700;font-size:14px;">Swiggy POC: Anirban Chatterjee</div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">Partner Support ID: POC-KOL-419</div>
        </div>
        <button class="btn-outline" style="width:100%;margin-bottom:8px;" id="hc-1">Issue with Payout / Settlement</button>
        <button class="btn-outline" style="width:100%;margin-bottom:8px;" id="hc-2">Menu Item Review Delay</button>
        <button class="btn-outline" style="width:100%;" id="hc-3">Delivery Partner Delay</button>
      `, () => {
        document.getElementById('close-m').onclick = closeModal;
        ['hc-1', 'hc-2', 'hc-3'].forEach((id) => {
          document.getElementById(id).onclick = () => {
            closeModal();
            showToast('Support ticket #SWG-HELP-204 created');
          };
        });
      });
    });
  }

  const switchBtn = container.querySelector('[data-action="switch-outlet"]');
  if (switchBtn) {
    switchBtn.addEventListener('click', () => openOutletSwitcher(ctx));
  }
}

export function openOutletSwitcher(ctx) {
  const { state, setActiveOutlet, refreshState } = ctx;
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
      <h3>Select Active Outlet</h3>
      <button class="icon-btn" id="close-m">✕</button>
    </div>
    ${state.outlets
      .map(
        (o) => `
      <div class="card" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer;${
        o.id === ctx.activeOutletId ? 'border-color:var(--orange);background:var(--orange-soft);' : ''
      }" data-pick-outlet="${o.id}">
        <div>
          <div style="font-weight:700;font-size:14px;">${escapeHtml(o.name)}</div>
          <div style="font-size:12px;color:var(--text-muted);">${escapeHtml(o.area)}, ${escapeHtml(o.city)} · RID ${escapeHtml(o.rid)}</div>
        </div>
        <span style="font-size:11px;font-weight:700;color:${o.online ? 'var(--green)' : 'var(--red)'};">
          ${o.online ? '● ONLINE' : '● OFFLINE'}
        </span>
      </div>
    `
      )
      .join('')}
  `, (root) => {
    document.getElementById('close-m').onclick = closeModal;
    root.querySelectorAll('[data-pick-outlet]').forEach((el) => {
      el.onclick = () => {
        setActiveOutlet(el.dataset.pickOutlet);
        closeModal();
        showToast('Switched active outlet');
        refreshState(false);
      };
    });
  });
}

export function renderOutletsScreen(ctx) {
  const { state } = ctx;
  const offlineCount = state.outlets.filter((o) => !o.online).length;
  const citiesCount = new Set(state.outlets.map((o) => o.city)).size;
  const totalSales = state.outlets.reduce((s, o) => s + o.salesToday, 0);
  const totalOrders = state.outlets.reduce((s, o) => s + o.ordersToday, 0);
  const totalCanc = state.outlets.reduce((s, o) => s + o.cancellationsToday, 0);
  const totalCancOrders = state.outlets.reduce((s, o) => s + o.cancelledOrdersToday, 0);
  const bizTab = ctx.ui.outletsBizTab || 'sales';

  return `
    <div class="navy-hero">
      <div class="navy-top-row">
        <div class="navy-title">All Outlets</div>
        <button class="icon-btn" style="color:#fff" data-nav="home">✕</button>
      </div>
      <div class="outlet-summary-pill">
        <span>${citiesCount} Cities | ${state.outlets.length} outlets | <span class="text-red-bright">${offlineCount} offline</span> &rsaquo;</span>
      </div>

      <div class="card" style="margin-top:16px;color:var(--text-main);">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:18px;font-weight:800;">Business</div>
            <div style="font-size:12px;color:var(--text-muted);">All Outlets</div>
          </div>
          <span style="color:var(--orange);font-weight:700;font-size:12px;">TODAY 📅</span>
        </div>

        <div class="pill-row" style="margin-top:14px;">
          <button class="pill ${bizTab === 'sales' ? 'active' : ''}" data-biz-tab="sales">Sales</button>
          <button class="pill ${bizTab === 'feedback' ? 'active' : ''}" data-biz-tab="feedback">Feedback</button>
          <button class="pill ${bizTab === 'customers' ? 'active' : ''}" data-biz-tab="customers">Customers</button>
        </div>

        ${
          bizTab === 'sales'
            ? `
          <div class="metric-grid-2" style="margin-top:16px;padding-bottom:14px;">
            <div>
              <div style="font-size:12px;color:var(--text-muted);">Sales</div>
              <div class="metric-val">${formatINR(totalSales)}</div>
              <div style="font-size:12px;color:var(--text-muted);">${totalOrders} Orders</div>
            </div>
            <div style="border-left:1px solid var(--border);padding-left:14px;">
              <div style="font-size:12px;color:var(--text-muted);">Cancellations</div>
              <div class="metric-val">${formatINR(totalCanc)}</div>
              <div style="font-size:12px;color:var(--text-muted);">${totalCancOrders} Orders</div>
            </div>
          </div>
        `
            : bizTab === 'feedback'
            ? `
          <div class="metric-grid-2" style="margin-top:16px;padding-bottom:14px;">
            <div>
              <div style="font-size:12px;color:var(--text-muted);">Avg Rating</div>
              <div class="metric-val">★ 4.2</div>
              <div class="metric-green">89 New Ratings</div>
            </div>
            <div style="border-left:1px solid var(--border);padding-left:14px;">
              <div style="font-size:12px;color:var(--text-muted);">Pending Replies</div>
              <div class="metric-val">${state.reviews.filter((r) => !r.resolved).length}</div>
              <div style="font-size:12px;color:var(--text-muted);">Respond to retain</div>
            </div>
          </div>
        `
            : `
          <div class="metric-grid-2" style="margin-top:16px;padding-bottom:14px;">
            <div>
              <div style="font-size:12px;color:var(--text-muted);">Repeat Customers</div>
              <div class="metric-val">62%</div>
              <div class="metric-green">▲ 4% this week</div>
            </div>
            <div style="border-left:1px solid var(--border);padding-left:14px;">
              <div style="font-size:12px;color:var(--text-muted);">New Customers</div>
              <div class="metric-val">314</div>
              <div style="font-size:12px;color:var(--text-muted);">Last 7 days</div>
            </div>
          </div>
        `
        }

        <button class="btn-black" data-nav="business-details">
          <span>See business details</span>
          <span>&rarr;</span>
        </button>
      </div>
    </div>

    <div class="section-pad">
      <div class="section-heading" style="margin-bottom:10px;">Manage Outlets Online / Offline</div>
      ${state.outlets
        .map(
          (o) => `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-weight:700;font-size:14px;">${escapeHtml(o.name)}</div>
            <div style="font-size:12px;color:var(--text-muted);">${escapeHtml(o.area)}, ${escapeHtml(o.city)} · RID ${escapeHtml(o.rid)}</div>
            <div style="font-size:12px;margin-top:4px;font-weight:600;color:${o.online ? 'var(--green)' : 'var(--red)'};">
              ${o.online ? 'Accepting Orders' : 'Offline — Not visible on Swiggy'}
            </div>
          </div>
          <label class="switch">
            <input type="checkbox" ${o.online ? 'checked' : ''} data-toggle-outlet="${o.id}" />
            <span class="slider"></span>
          </label>
        </div>
      `
        )
        .join('')}
    </div>
  `;
}

export function bindOutletsScreen(container, ctx) {
  container.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', () => ctx.navigate(el.dataset.nav));
  });
  container.querySelectorAll('[data-biz-tab]').forEach((el) => {
    el.addEventListener('click', () => {
      ctx.ui.outletsBizTab = el.dataset.bizTab;
      ctx.render();
    });
  });
  container.querySelectorAll('[data-toggle-outlet]').forEach((chk) => {
    chk.addEventListener('change', async () => {
      await apiPatch(`/api/outlets/${chk.dataset.toggleOutlet}`, { online: chk.checked });
      showToast(chk.checked ? 'Outlet is now ONLINE' : 'Outlet marked OFFLINE');
      await ctx.refreshState();
    });
  });
}

export function renderBusinessDetailsScreen(ctx) {
  const { state } = ctx;
  const totalSales = state.outlets.reduce((s, o) => s + o.salesToday, 0);
  const totalOrders = state.outlets.reduce((s, o) => s + o.ordersToday, 0);
  const totalCanc = state.outlets.reduce((s, o) => s + o.cancellationsToday, 0);
  const totalCancOrders = state.outlets.reduce((s, o) => s + o.cancelledOrdersToday, 0);

  return `
    <div class="light-header">
      <div class="light-header-row">
        <div style="display:flex;align-items:center;gap:10px;">
          <button class="icon-btn" data-nav="outlets">&larr;</button>
          <span style="font-size:18px;font-weight:700;">Business Details</span>
        </div>
      </div>
    </div>

    <div class="section-pad">
      <div class="card" style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-weight:700;font-size:15px;">${state.outlets.length} Outlets</div>
          <div style="font-size:12px;color:var(--text-muted);">Today</div>
        </div>
        <button class="pill-orange-link" data-action="filter-info">Filter</button>
      </div>

      <div style="text-align:center;font-size:12px;color:var(--text-muted);margin:6px 0 12px;">
        From 12:00 AM to Now Today
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <span class="section-heading">Sales</span>
          <span class="pill" style="background:var(--orange-soft);color:var(--orange);border:none;font-size:12px;padding:4px 10px;" data-action="tips">💡 Tips</span>
        </div>

        <div class="metric-grid-2" style="padding-bottom:14px;border-bottom:1px dashed var(--border);">
          <div>
            <div style="font-size:12px;color:var(--text-muted);">Total Sales</div>
            <div class="metric-val">${formatINR(totalSales)}</div>
            <div class="metric-green">▲ 25% vs yesterday</div>
          </div>
          <div>
            <div style="font-size:12px;color:var(--text-muted);">Orders</div>
            <div class="metric-val">${totalOrders}</div>
            <div class="metric-green">▲ 12% vs yesterday</div>
          </div>
        </div>

        <div class="metric-grid-2" style="padding-top:14px;padding-bottom:16px;">
          <div>
            <div style="font-size:12px;color:var(--text-muted);">Cancelled Orders Loss</div>
            <div class="metric-val">${formatINR(totalCanc)}</div>
            <div class="metric-red">▲ 8% vs yesterday</div>
          </div>
          <div>
            <div style="font-size:12px;color:var(--text-muted);">Cancelled</div>
            <div class="metric-val">${totalCancOrders}</div>
            <div class="metric-green">▼ 15% vs yesterday</div>
          </div>
        </div>

        <button class="btn-outline" style="width:100%;font-weight:700;" data-action="outlet-breakdown">
          See All Outlet Level Details
        </button>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <span class="section-heading">Conversion Funnel</span>
          <span class="pill" style="background:var(--orange-soft);color:var(--orange);border:none;font-size:12px;padding:4px 10px;">💡 Tips</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;font-size:13px;">
          <div style="display:flex;justify-content:space-between;">
            <span>Menu Visits</span>
            <strong>4,820</strong>
          </div>
          <div style="height:8px;background:#e5e7eb;border-radius:6px;overflow:hidden;"><div style="width:100%;height:100%;background:var(--orange);"></div></div>
          <div style="display:flex;justify-content:space-between;">
            <span>Cart Additions (34%)</span>
            <strong>1,638</strong>
          </div>
          <div style="height:8px;background:#e5e7eb;border-radius:6px;overflow:hidden;"><div style="width:34%;height:100%;background:var(--orange);"></div></div>
          <div style="display:flex;justify-content:space-between;">
            <span>Orders Placed (20% of carts)</span>
            <strong>${totalOrders}</strong>
          </div>
          <div style="height:8px;background:#e5e7eb;border-radius:6px;overflow:hidden;"><div style="width:16%;height:100%;background:var(--green);"></div></div>
        </div>
      </div>
    </div>
  `;
}

export function bindBusinessDetailsScreen(container, ctx) {
  container.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', () => ctx.navigate(el.dataset.nav));
  });
  const bdBtn = container.querySelector('[data-action="outlet-breakdown"]');
  if (bdBtn) {
    bdBtn.addEventListener('click', () => {
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3>Outlet Level Sales</h3>
          <button class="icon-btn" id="close-m">✕</button>
        </div>
        ${ctx.state.outlets
          .map(
            (o) => `
          <div class="card" style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-weight:700;font-size:14px;">${escapeHtml(o.name)}</div>
              <div style="font-size:12px;color:var(--text-muted);">${o.ordersToday} orders · ${o.cancelledOrdersToday} cancelled</div>
            </div>
            <div style="text-align:right;">
              <div style="font-weight:800;font-size:15px;">${formatINR(o.salesToday)}</div>
            </div>
          </div>
        `
          )
          .join('')}
      `, () => {
        document.getElementById('close-m').onclick = closeModal;
      });
    });
  }
}
