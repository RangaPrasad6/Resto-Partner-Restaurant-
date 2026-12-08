import { apiPatch, apiPost, escapeHtml, formatINR, showToast } from '../api.js';

export function renderOrdersScreen(ctx) {
  const { state, ui } = ctx;
  const tab = ui.ordersTab || 'new';
  const counts = {
    new: state.orders.filter((o) => o.status === 'new').length,
    preparing: state.orders.filter((o) => o.status === 'preparing').length,
    ready: state.orders.filter((o) => o.status === 'ready').length,
    delivered: state.orders.filter((o) => o.status === 'delivered' || o.status === 'rejected').length,
  };

  const list = state.orders.filter((o) =>
    tab === 'delivered' ? o.status === 'delivered' || o.status === 'rejected' : o.status === tab
  );

  return `
    <div class="light-header">
      <div class="light-header-row">
        <div>
          <div style="font-size:18px;font-weight:800;">Orders</div>
          <div style="font-size:12px;color:var(--text-muted);">Live order management</div>
        </div>
        <button class="btn-orange" style="width:auto;padding:8px 12px;font-size:12px;" id="sim-order-btn">+ Simulate Order</button>
      </div>
      <div class="pill-row" style="margin-top:12px;">
        <button class="pill ${tab === 'new' ? 'active' : ''}" data-otab="new">New (${counts.new})</button>
        <button class="pill ${tab === 'preparing' ? 'active' : ''}" data-otab="preparing">Preparing (${counts.preparing})</button>
        <button class="pill ${tab === 'ready' ? 'active' : ''}" data-otab="ready">Ready (${counts.ready})</button>
        <button class="pill ${tab === 'delivered' ? 'active' : ''}" data-otab="delivered">Past (${counts.delivered})</button>
      </div>
    </div>

    <div class="section-pad">
      ${
        list.length === 0
          ? `<div class="card" style="text-align:center;padding:32px 16px;">
              <div style="font-size:32px;margin-bottom:8px;">🛍️</div>
              <div style="font-weight:700;font-size:15px;">No ${tab} orders right now</div>
              <div style="font-size:12px;color:var(--text-muted);margin-top:4px;">Tap "+ Simulate Order" to test a live incoming order.</div>
            </div>`
          : list
              .map(
                (o) => `
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <div>
                  <span style="font-weight:800;font-size:15px;">#${escapeHtml(o.id)}</span>
                  <span style="font-size:12px;color:var(--text-muted);margin-left:6px;">${escapeHtml(o.placedAt)}</span>
                </div>
                <span class="pill" style="font-size:11px;padding:3px 9px;background:${
                  o.status === 'new'
                    ? 'var(--orange-soft);color:var(--orange);border-color:var(--orange);'
                    : o.status === 'preparing'
                    ? '#eff6ff;color:#2563eb;border-color:#bfdbfe;'
                    : o.status === 'ready'
                    ? 'var(--green-soft);color:var(--green);border-color:#a7f3d0;'
                    : '#f3f4f6;color:var(--text-muted);'
                }">${o.status.toUpperCase()}</span>
              </div>

              <div style="font-size:13px;font-weight:600;margin-bottom:8px;">Customer: ${escapeHtml(o.customerName)} · ${escapeHtml(o.paymentMode)}</div>

              <div style="border-top:1px dashed var(--border);border-bottom:1px dashed var(--border);padding:8px 0;margin-bottom:10px;">
                ${o.items
                  .map(
                    (it) => `
                  <div style="display:flex;justify-content:space-between;font-size:13px;padding:3px 0;">
                    <span>${it.qty} × ${escapeHtml(it.name)}</span>
                    <strong>${formatINR(it.price * it.qty)}</strong>
                  </div>
                `
                  )
                  .join('')}
              </div>

              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:${o.status === 'delivered' || o.status === 'rejected' ? '0' : '12px'};">
                <span style="font-size:12px;color:var(--text-muted);">${o.riderName ? '🛵 ' + escapeHtml(o.riderName) : 'Prep time: ' + o.prepMinutes + ' mins'}</span>
                <span style="font-weight:800;font-size:15px;">Total: ${formatINR(o.total)}</span>
              </div>

              ${
                o.status === 'new'
                  ? `<div style="display:grid;grid-template-columns:1fr 2fr;gap:8px;">
                      <button class="btn-outline" style="color:var(--red);border-color:#fecaca;" data-order-act="reject" data-id="${o.id}">Reject</button>
                      <button class="btn-orange" data-order-act="accept" data-id="${o.id}">Accept Order (${o.prepMinutes}m)</button>
                    </div>`
                  : o.status === 'preparing'
                  ? `<button class="btn-orange" style="background:var(--green);" data-order-act="ready" data-id="${o.id}">Mark Food Ready</button>`
                  : o.status === 'ready'
                  ? `<button class="btn-black" style="justify-content:center;" data-order-act="handover" data-id="${o.id}">Handover to Delivery Partner ✓</button>`
                  : ''
              }
            </div>
          `
              )
              .join('')
      }
    </div>
  `;
}

export function bindOrdersScreen(container, ctx) {
  container.querySelectorAll('[data-otab]').forEach((btn) => {
    btn.onclick = () => {
      ctx.ui.ordersTab = btn.dataset.otab;
      ctx.render();
    };
  });

  const simBtn = document.getElementById('sim-order-btn');
  if (simBtn) {
    simBtn.onclick = async () => {
      await apiPost('/api/orders', { outletId: ctx.activeOutletId });
      ctx.ui.ordersTab = 'new';
      showToast('New Swiggy order received!');
      await ctx.refreshState();
    };
  }

  container.querySelectorAll('[data-order-act]').forEach((btn) => {
    btn.onclick = async () => {
      const id = btn.dataset.id;
      const act = btn.dataset.orderAct;
      const statusMap = {
        accept: 'preparing',
        reject: 'rejected',
        ready: 'ready',
        handover: 'delivered',
      };
      await apiPatch(`/api/orders/${id}`, { status: statusMap[act] });
      showToast(`Order #${id} updated to ${statusMap[act]}`);
      await ctx.refreshState();
    };
  });
}
