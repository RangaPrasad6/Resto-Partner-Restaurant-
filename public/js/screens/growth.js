import { apiPatch, apiPost, closeModal, escapeHtml, formatINR, openModal, showToast } from '../api.js';

export function renderGrowthScreen(ctx) {
  return `
    <div class="light-header">
      <div style="font-size:18px;font-weight:800;">Growth &amp; Marketing</div>
      <div style="font-size:12px;color:var(--text-muted);">Boost visibility, orders &amp; repeat customers</div>
    </div>
    <div class="section-pad">
      <div class="card" style="cursor:pointer;" data-nav="ads">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-weight:800;font-size:16px;">📢 Setup Ad Campaigns</div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">Quick Ad setup, custom targeting &amp; live ROAS tracking</div>
          </div>
          <span style="color:var(--orange);font-size:18px;">&rsaquo;</span>
        </div>
      </div>

      <div class="card" style="cursor:pointer;" data-nav="discounts">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-weight:800;font-size:16px;">🏷️ Build your own discounts</div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">Percentage discounts, SwiggyONE Exclusive, BOGO &amp; FLATOFF</div>
          </div>
          <span style="color:var(--orange);font-size:18px;">&rsaquo;</span>
        </div>
      </div>

      <div class="card" style="cursor:pointer;" data-nav="ratings">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-weight:800;font-size:16px;">⭐ Customer Ratings &amp; Reviews</div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">Track item-level ratings &amp; respond to customers</div>
          </div>
          <span style="color:var(--orange);font-size:18px;">&rsaquo;</span>
        </div>
      </div>
    </div>
  `;
}

export function bindGrowthScreen(container, ctx) {
  container.querySelectorAll('[data-nav]').forEach((el) => {
    el.onclick = () => ctx.navigate(el.dataset.nav);
  });
}

export function renderAdsScreen(ctx) {
  const { state } = ctx;
  return `
    <div class="light-header">
      <div class="light-header-row">
        <div style="display:flex;align-items:center;gap:10px;">
          <button class="icon-btn" data-nav="growth">&larr;</button>
          <div>
            <div style="font-size:18px;font-weight:800;">Setup Ad Campaigns</div>
            <div style="height:3px;width:90px;background:var(--orange);border-radius:2px;margin-top:2px;"></div>
          </div>
        </div>
      </div>
    </div>

    <div class="section-pad">
      <div class="card" style="display:flex;align-items:center;gap:14px;cursor:pointer;" id="quick-ad-btn">
        <div style="width:48px;height:48px;border-radius:12px;background:var(--orange-soft);display:flex;align-items:center;justify-content:center;font-size:24px;">⚡</div>
        <div style="flex:1;">
          <div style="font-weight:800;font-size:15px;">Quick Ad setup</div>
          <div style="font-size:12px;color:var(--text-muted);">Instantly increase your visibility in just 1 tap</div>
        </div>
        <span style="color:var(--orange);font-weight:700;">&rsaquo;</span>
      </div>

      <div class="card" style="display:flex;align-items:center;gap:14px;cursor:pointer;" id="custom-ad-btn">
        <div style="width:48px;height:48px;border-radius:12px;background:#eef2ff;display:flex;align-items:center;justify-content:center;font-size:24px;">✏️</div>
        <div style="flex:1;">
          <div style="font-weight:800;font-size:15px;">Build your own Ad</div>
          <div style="font-size:12px;color:var(--text-muted);">Get more menu visits by customising customer targeting, slots &amp; more</div>
        </div>
        <span style="color:var(--orange);font-weight:700;">&rsaquo;</span>
      </div>

      <div class="purple-outline-card" id="track-ads-btn">
        <div style="display:flex;align-items:center;gap:12px;">
          <span style="font-size:22px;">📈</span>
          <span style="font-weight:800;font-size:15px;">Track advertisements (${state.ads.length})</span>
        </div>
        <span style="color:var(--purple);font-weight:700;">&rsaquo;</span>
      </div>

      <div class="section-heading" style="margin:16px 0 10px;">Active &amp; Recent Campaigns</div>
      ${state.ads
        .map(
          (ad) => `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-weight:700;font-size:14px;">${escapeHtml(ad.name)}</div>
              <div style="font-size:12px;color:var(--text-muted);">${escapeHtml(ad.type)} · ${formatINR(ad.budgetPerDay)}/day · ${escapeHtml(ad.slot)}</div>
            </div>
            <label class="switch">
              <input type="checkbox" ${ad.status === 'active' ? 'checked' : ''} data-toggle-ad="${ad.id}" />
              <span class="slider"></span>
            </label>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px;padding-top:10px;border-top:1px dashed var(--border);font-size:12px;">
            <div><span style="color:var(--text-muted);">Views</span><br/><strong>${ad.impressions}</strong></div>
            <div><span style="color:var(--text-muted);">Orders</span><br/><strong>${ad.orders}</strong></div>
            <div><span style="color:var(--text-muted);">Revenue</span><br/><strong>${formatINR(ad.revenue)}</strong></div>
          </div>
        </div>
      `
        )
        .join('')}
    </div>
  `;
}

export function bindAdsScreen(container, ctx) {
  container.querySelector('[data-nav="growth"]').onclick = () => ctx.navigate('growth');

  document.getElementById('quick-ad-btn').onclick = () => {
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3>Quick Ad Setup (1-Tap)</h3>
        <button class="icon-btn" id="close-m">✕</button>
      </div>
      <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">Recommended daily budget for your area: ₹350/day</p>
      <input class="form-field" id="qad-name" value="Instant Peak Hour Boost" style="margin-bottom:10px;" />
      <input class="form-field" id="qad-budget" type="number" value="350" />
      <button class="btn-orange" style="margin-top:14px;" id="launch-qad">Launch Campaign Now</button>
    `, () => {
      document.getElementById('close-m').onclick = closeModal;
      document.getElementById('launch-qad').onclick = async () => {
        await apiPost('/api/ads', {
          name: document.getElementById('qad-name').value.trim(),
          budgetPerDay: Number(document.getElementById('qad-budget').value),
          type: 'Quick Ad',
          slot: 'All Day',
        });
        closeModal();
        showToast('Quick Ad campaign launched!');
        await ctx.refreshState();
      };
    });
  };

  document.getElementById('custom-ad-btn').onclick = () => {
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3>Build Your Own Ad</h3>
        <button class="icon-btn" id="close-m">✕</button>
      </div>
      <input class="form-field" id="cad-name" placeholder="Campaign Name" style="margin-bottom:10px;" />
      <input class="form-field" id="cad-budget" type="number" placeholder="Daily Budget (₹)" value="500" style="margin-bottom:10px;" />
      <select class="form-field" id="cad-slot" style="margin-bottom:14px;">
        <option value="12:00 PM - 3:00 PM">Lunch Slot (12 PM - 3 PM)</option>
        <option value="7:00 PM - 11:00 PM">Dinner Slot (7 PM - 11 PM)</option>
        <option value="All Day">All Day</option>
      </select>
      <button class="btn-orange" id="launch-cad">Create Custom Ad</button>
    `, () => {
      document.getElementById('close-m').onclick = closeModal;
      document.getElementById('launch-cad').onclick = async () => {
        await apiPost('/api/ads', {
          name: document.getElementById('cad-name').value.trim() || 'Custom Targeted Ad',
          budgetPerDay: Number(document.getElementById('cad-budget').value),
          type: 'Custom Ad',
          slot: document.getElementById('cad-slot').value,
        });
        closeModal();
        showToast('Custom Ad created!');
        await ctx.refreshState();
      };
    });
  };

  container.querySelectorAll('[data-toggle-ad]').forEach((chk) => {
    chk.onchange = async () => {
      await apiPatch(`/api/ads/${chk.dataset.toggleAd}`, { status: chk.checked ? 'active' : 'paused' });
      showToast(chk.checked ? 'Campaign resumed' : 'Campaign paused');
      await ctx.refreshState();
    };
  });
}

export function renderDiscountsScreen(ctx) {
  const { state } = ctx;
  return `
    <div class="light-header">
      <div class="light-header-row">
        <div style="display:flex;align-items:center;gap:10px;">
          <button class="icon-btn" data-nav="growth">&larr;</button>
          <div>
            <div style="font-size:18px;font-weight:800;">Build your own discounts</div>
            <div style="height:3px;width:90px;background:var(--orange);border-radius:2px;margin-top:2px;"></div>
          </div>
        </div>
      </div>
    </div>

    <div class="section-pad">
      <div class="card" style="cursor:pointer;" data-new-disc="Percentage Discount">
        <div style="display:flex;align-items:center;gap:12px;">
          <span style="font-size:26px;">🏷️</span>
          <div style="flex:1;">
            <div style="font-weight:800;font-size:15px;">Percentage Discount</div>
            <div style="font-size:12px;color:var(--text-muted);">Increase orders, average order values using SWIGGYIT, JUMBO &amp; PARTY</div>
          </div>
          <span style="color:var(--orange);">&rsaquo;</span>
        </div>
      </div>

      <div class="card" style="cursor:pointer;" data-new-disc="SwiggyONE Exclusive Offer">
        <div style="display:flex;align-items:center;gap:12px;">
          <span style="font-size:22px;font-weight:900;color:var(--orange);">one</span>
          <div style="flex:1;">
            <div style="font-weight:800;font-size:15px;">SwiggyONE Exclusive Offer</div>
            <div style="font-size:12px;color:var(--text-muted);">Attract high value SwiggyONE customers by using exclusive discounts</div>
          </div>
          <span style="color:var(--orange);">&rsaquo;</span>
        </div>
      </div>

      <div class="card" style="cursor:pointer;" data-new-disc="Delight users">
        <div style="display:flex;align-items:center;gap:12px;">
          <span style="font-size:26px;">😄</span>
          <div style="flex:1;">
            <div style="font-weight:800;font-size:15px;">Delight users</div>
            <div style="font-size:12px;color:var(--text-muted);">Use special constructs for extra visibility with DOTD, BOGO and FLATOFF</div>
          </div>
          <span style="color:var(--orange);">&rsaquo;</span>
        </div>
      </div>

      <div class="purple-outline-card" id="preview-disc-btn">
        <div style="display:flex;align-items:center;gap:12px;">
          <span style="font-size:22px;">🎟️</span>
          <div>
            <div style="font-weight:800;font-size:14px;">Preview discounts</div>
            <div style="font-size:12px;color:var(--text-muted);">Check out how your discounts look on the consumer app</div>
          </div>
        </div>
        <span style="color:var(--orange);">&rsaquo;</span>
      </div>

      <div class="section-heading" style="margin:16px 0 10px;">Your Offers (${state.discounts.length})</div>
      ${state.discounts
        .map(
          (d) => `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <span style="background:var(--orange-soft);color:var(--orange);font-size:11px;font-weight:800;padding:2px 7px;border-radius:6px;">${escapeHtml(d.code)}</span>
              <div style="font-weight:700;font-size:14px;margin-top:4px;">${escapeHtml(d.title)}</div>
              <div style="font-size:12px;color:var(--text-muted);">Min order ${formatINR(d.minOrder)} · ${d.ordersUsed} orders · ${formatINR(d.revenueGenerated)} rev</div>
            </div>
            <label class="switch">
              <input type="checkbox" ${d.active ? 'checked' : ''} data-toggle-disc="${d.id}" />
              <span class="slider"></span>
            </label>
          </div>
        </div>
      `
        )
        .join('')}
    </div>
  `;
}

export function bindDiscountsScreen(container, ctx) {
  container.querySelector('[data-nav="growth"]').onclick = () => ctx.navigate('growth');

  container.querySelectorAll('[data-new-disc]').forEach((card) => {
    card.onclick = () => {
      const cat = card.dataset.newDisc;
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3>Create ${escapeHtml(cat)}</h3>
          <button class="icon-btn" id="close-m">✕</button>
        </div>
        <input class="form-field" id="disc-code" placeholder="Coupon Code (e.g., PARTY30)" style="margin-bottom:10px;" />
        <input class="form-field" id="disc-title" placeholder="Offer Title (e.g., 30% OFF up to ₹75)" style="margin-bottom:10px;" />
        <input class="form-field" id="disc-min" type="number" value="199" placeholder="Min Order ₹" />
        <button class="btn-orange" style="margin-top:14px;" id="save-disc">Activate Discount</button>
      `, () => {
        document.getElementById('close-m').onclick = closeModal;
        document.getElementById('save-disc').onclick = async () => {
          await apiPost('/api/discounts', {
            category: cat,
            code: document.getElementById('disc-code').value.trim() || 'SAVE25',
            title: document.getElementById('disc-title').value.trim() || '25% OFF up to ₹60',
            minOrder: Number(document.getElementById('disc-min').value) || 199,
          });
          closeModal();
          showToast('Discount activated on Swiggy!');
          await ctx.refreshState();
        };
      });
    };
  });

  document.getElementById('preview-disc-btn').onclick = () => {
    const active = ctx.state.discounts.filter((d) => d.active);
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3>Consumer App Preview</h3>
        <button class="icon-btn" id="close-m">✕</button>
      </div>
      ${active
        .map(
          (d) => `<div class="card" style="border-style:dashed;border-color:var(--orange);background:var(--orange-soft);">
          <div style="font-weight:800;color:var(--orange);">${escapeHtml(d.title)}</div>
          <div style="font-size:12px;color:var(--text-main);margin-top:2px;">USE CODE <strong>${escapeHtml(d.code)}</strong> | ABOVE ${formatINR(d.minOrder)}</div>
        </div>`
        )
        .join('')}
    `, () => {
      document.getElementById('close-m').onclick = closeModal;
    });
  };

  container.querySelectorAll('[data-toggle-disc]').forEach((chk) => {
    chk.onchange = async () => {
      await apiPatch(`/api/discounts/${chk.dataset.toggleDisc}`, { active: chk.checked });
      showToast(chk.checked ? 'Offer activated' : 'Offer paused');
      await ctx.refreshState();
    };
  });
}

export function renderRatingsScreen(ctx) {
  const { state, ui } = ctx;
  const outlet = state.outlets.find((o) => o.id === ctx.activeOutletId) || state.outlets[0];
  const period = ui.ratingPeriod || 'This week';

  return `
    <div class="light-header">
      <div class="light-header-row">
        <div style="display:flex;align-items:center;gap:8px;">
          <button class="icon-btn" data-nav="home">&larr;</button>
          <div>
            <div style="font-size:17px;font-weight:800;">${escapeHtml(outlet.name)}</div>
            <div style="font-size:12px;color:var(--text-muted);">All Outlets</div>
          </div>
        </div>
        <div style="text-align:right;">
          <span class="rating-badge">★ ${outlet.rating}</span>
          <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${outlet.lifetimeRatings} Lifetime Ratings</div>
        </div>
      </div>
    </div>

    <div class="section-pad">
      <div class="section-heading" style="margin-bottom:10px;">Your Performance</div>
      <div class="pill-row" style="margin-bottom:14px;">
        ${['This week', 'Last week', 'This month']
          .map((p) => `<button class="pill ${period === p ? 'active' : ''}" data-rperiod="${p}">${p}</button>`)
          .join('')}
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <div>
            <div style="font-weight:700;font-size:15px;">Rating trend</div>
            <div style="font-size:12px;color:var(--text-muted);">${period} · 89 New Ratings</div>
          </div>
          <span style="color:var(--red);font-weight:800;font-size:18px;">↘ 4.1</span>
        </div>

        <div class="metric-grid-2" style="padding-top:10px;border-top:1px dashed var(--border);">
          <div>
            <div style="font-weight:700;font-size:13px;margin-bottom:8px;">Low rated items</div>
            ${state.itemRatings.low
              .map(
                (it) => `<div style="font-size:12px;margin-bottom:6px;">
                <span style="color:var(--red);font-weight:700;">★ ${it.rating}</span> ${escapeHtml(it.name)}
              </div>`
              )
              .join('')}
          </div>
          <div>
            <div style="font-weight:700;font-size:13px;margin-bottom:8px;">Top rated items</div>
            ${state.itemRatings.top
              .map(
                (it) => `<div style="font-size:12px;margin-bottom:6px;">
                <span style="color:var(--green);font-weight:700;">★ ${it.rating}</span> ${escapeHtml(it.name)}
              </div>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <div class="section-heading" style="margin-top:16px;">Your Ratings</div>
      <div class="section-sub" style="margin-bottom:12px;">Respond to the customers and retain them now!</div>

      ${state.reviews
        .map(
          (r) => `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span class="rating-badge" style="background:${r.rating >= 4 ? 'var(--green)' : r.rating === 3 ? 'var(--amber)' : 'var(--red)'};">★ ${r.rating}</span>
            <span style="font-size:12px;font-weight:700;color:${r.resolved ? 'var(--green)' : 'var(--orange)'};">
              ${r.resolved ? 'RESOLVED ✓✓' : 'NEEDS REPLY'}
            </span>
          </div>
          <div style="font-weight:700;font-size:14px;">${escapeHtml(r.customerName)} · <span style="font-weight:400;color:var(--text-muted);font-size:12px;">${escapeHtml(r.date)}</span></div>
          <div style="font-size:12px;color:var(--text-muted);margin:2px 0 8px;">Ordered: ${escapeHtml(r.itemsOrdered)}</div>
          <p style="font-size:13px;line-height:1.4;">${escapeHtml(r.comment)}</p>
          ${
            r.reply
              ? `<div style="background:#f8fafc;border-left:3px solid var(--orange);padding:8px 10px;border-radius:6px;margin-top:10px;font-size:12px;">
                  <strong>Your Reply:</strong> ${escapeHtml(r.reply)}
                </div>`
              : `<button class="btn-orange" style="margin-top:10px;padding:9px;" data-reply-rev="${r.id}">Reply &amp; Resolve</button>`
          }
        </div>
      `
        )
        .join('')}
    </div>
  `;
}

export function bindRatingsScreen(container, ctx) {
  container.querySelector('[data-nav="home"]').onclick = () => ctx.navigate('home');
  container.querySelectorAll('[data-rperiod]').forEach((b) => {
    b.onclick = () => {
      ctx.ui.ratingPeriod = b.dataset.rperiod;
      ctx.render();
    };
  });
  container.querySelectorAll('[data-reply-rev]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.replyRev;
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3>Respond to Customer</h3>
          <button class="icon-btn" id="close-m">✕</button>
        </div>
        <textarea class="form-field" id="rev-reply-in" rows="3" placeholder="Write a polite apology or thank-you message...">Sorry for the inconvenience! We have shared this with our kitchen team.</textarea>
        <button class="btn-orange" style="margin-top:12px;" id="send-reply-btn">Send Reply &amp; Mark Resolved</button>
      `, () => {
        document.getElementById('close-m').onclick = closeModal;
        document.getElementById('send-reply-btn').onclick = async () => {
          const reply = document.getElementById('rev-reply-in').value.trim();
          if (!reply) return;
          await apiPatch(`/api/reviews/${id}`, { reply, resolved: true });
          closeModal();
          showToast('Reply sent & review resolved!');
          await ctx.refreshState();
        };
      });
    };
  });
}

export function renderPayoutsScreen(ctx) {
  const { state, ui } = ctx;
  const pTab = ui.payoutTab || 'overview';

  return `
    <div class="light-header">
      <div class="light-header-row">
        <div style="display:flex;align-items:center;gap:10px;">
          <button class="icon-btn" data-nav="home">&larr;</button>
          <span style="font-size:18px;font-weight:800;">Payouts &amp; Finance</span>
        </div>
        <span style="color:var(--orange);font-size:13px;font-weight:700;">Learn more ?</span>
      </div>

      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:14px;text-align:center;">
        <button class="icon-btn" style="flex-direction:column;border-radius:10px;font-size:11px;${pTab === 'overview' ? 'border-bottom:3px solid var(--orange);color:var(--text-main);font-weight:700;' : 'color:var(--text-muted);'}" data-ptab="overview">
          <span style="font-size:20px;">💰</span><span>Payout Overview</span>
        </button>
        <button class="icon-btn" style="flex-direction:column;border-radius:10px;font-size:11px;${pTab === 'reports' ? 'border-bottom:3px solid var(--orange);color:var(--text-main);font-weight:700;' : 'color:var(--text-muted);'}" data-ptab="reports">
          <span style="font-size:20px;">📁</span><span>Download Reports</span>
        </button>
        <button class="icon-btn" style="flex-direction:column;border-radius:10px;font-size:11px;${pTab === 'credit' ? 'border-bottom:3px solid var(--orange);color:var(--text-main);font-weight:700;' : 'color:var(--text-muted);'}" data-ptab="credit">
          <span style="font-size:20px;">💵</span><span>My Credit</span>
        </button>
        <button class="icon-btn" style="flex-direction:column;border-radius:10px;font-size:11px;${pTab === 'policies' ? 'border-bottom:3px solid var(--orange);color:var(--text-main);font-weight:700;' : 'color:var(--text-muted);'}" data-ptab="policies">
          <span style="font-size:20px;">📋</span><span>Fees &amp; Policies</span>
        </button>
      </div>
    </div>

    <div class="section-pad">
      ${
        pTab === 'overview'
          ? `
        <div class="section-heading" style="margin-bottom:10px;">Kolkata ^</div>
        ${state.payouts
          .map(
            (p) => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:10px;border-bottom:1px solid #f1f3f5;">
              <span style="font-size:13px;color:var(--text-muted);font-weight:600;">${escapeHtml(p.area)} · RID : ${escapeHtml(p.rid)}</span>
              <button class="pill-orange-link" data-view-payout="${p.id}">View All Payouts</button>
            </div>
            <div class="metric-grid-2" style="padding:12px 0;">
              <div>
                <div style="font-size:12px;color:var(--text-muted);">Payout till date</div>
                <div style="font-size:22px;font-weight:800;color:var(--green);margin-top:2px;">${formatINR(p.amount)} ⓘ</div>
              </div>
              <div style="text-align:right;">
                <div style="font-size:12px;color:var(--text-muted);">Orders till now</div>
                <div style="font-size:22px;font-weight:800;margin-top:2px;">
                  ${p.orders} ${p.pendingOrders > 0 ? `<span style="color:var(--red);font-size:15px;">+ ${p.pendingOrders}</span>` : ''}
                </div>
              </div>
            </div>
            ${
              p.pendingOrders > 0
                ? `<button style="width:100%;background:#fff5f5;border:1px solid #fecaca;border-radius:10px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;margin-bottom:10px;" data-resolve-payout="${p.id}">
                    <span style="font-size:12px;font-weight:700;color:var(--red);">⚠ Resolve ${p.pendingOrders} orders to recalculate payout</span>
                    <span style="color:var(--red);font-weight:700;">&rsaquo;</span>
                  </button>`
                : ''
            }
            <div style="font-size:12px;color:var(--text-muted);">
              Payment by <strong>${escapeHtml(p.paymentBy)}</strong> | Payout for <strong>${escapeHtml(p.period)}</strong>
            </div>
          </div>
        `
          )
          .join('')}
      `
          : pTab === 'reports'
          ? `
        <div class="card">
          <div class="section-heading">Download Settlement Reports</div>
          <div class="section-sub" style="margin-bottom:14px;">Export GST-ready payout statements as CSV</div>
          <button class="btn-orange" id="download-csv-btn">Download Payout CSV Report</button>
        </div>
      `
          : pTab === 'credit'
          ? `
        <div class="card">
          <div class="section-heading">Swiggy Partner Credit Line</div>
          <div class="metric-val" style="margin-top:8px;">₹2,50,000</div>
          <div class="section-sub">Pre-approved working capital at 1.2% monthly interest</div>
          <button class="btn-orange" style="margin-top:14px;" id="apply-credit-btn">Check Eligibility</button>
        </div>
      `
          : `
        <div class="card">
          <div class="section-heading">Commission &amp; Settlement Policy</div>
          <p style="font-size:13px;color:var(--text-muted);margin-top:8px;line-height:1.5;">
            Weekly payouts are settled every Wednesday directly to your verified bank account. Platform service fee &amp; GST on commission are itemized in each cycle invoice.
          </p>
        </div>
      `
      }
    </div>
  `;
}

export function bindPayoutsScreen(container, ctx) {
  container.querySelector('[data-nav="home"]').onclick = () => ctx.navigate('home');
  container.querySelectorAll('[data-ptab]').forEach((b) => {
    b.onclick = () => {
      ctx.ui.payoutTab = b.dataset.ptab;
      ctx.render();
    };
  });

  container.querySelectorAll('[data-resolve-payout]').forEach((btn) => {
    btn.onclick = async () => {
      await apiPost(`/api/payouts/${btn.dataset.resolvePayout}/resolve`);
      showToast('Pending orders reconciled & payout recalculated!');
      await ctx.refreshState();
    };
  });

  container.querySelectorAll('[data-view-payout]').forEach((btn) => {
    btn.onclick = () => {
      const p = ctx.state.payouts.find((x) => x.id === btn.dataset.viewPayout);
      if (!p) return;
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3>${escapeHtml(p.area)} Payout History</h3>
          <button class="icon-btn" id="close-m">✕</button>
        </div>
        ${p.history
          .map(
            (h) => `<div class="card" style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-weight:700;font-size:14px;">${escapeHtml(h.cycle)}</div>
              <div style="font-size:12px;color:var(--text-muted);">${h.orders} orders · ${escapeHtml(h.status)}</div>
            </div>
            <div style="font-weight:800;color:var(--green);">${formatINR(h.amount)}</div>
          </div>`
          )
          .join('')}
      `, () => {
        document.getElementById('close-m').onclick = closeModal;
      });
    };
  });

  const csvBtn = document.getElementById('download-csv-btn');
  if (csvBtn) {
    csvBtn.onclick = () => {
      const rows = ['Area,RID,Amount,Orders,Period'];
      ctx.state.payouts.forEach((p) => rows.push(`${p.area},${p.rid},${p.amount},${p.orders},${p.period}`));
      const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'swiggy-payout-report.csv';
      a.click();
      showToast('Payout CSV downloaded!');
    };
  }

  const credBtn = document.getElementById('apply-credit-btn');
  if (credBtn) {
    credBtn.onclick = () => showToast('Credit eligibility request submitted!');
  }
}

export function renderSettingsScreen(ctx) {
  const outlet = ctx.state.outlets.find((o) => o.id === ctx.activeOutletId) || ctx.state.outlets[0];
  return `
    <div class="light-header">
      <div style="font-size:18px;font-weight:800;">Settings &amp; Outlet Profile</div>
    </div>
    <div class="section-pad">
      <div class="card">
        <div style="font-weight:800;font-size:16px;">${escapeHtml(outlet.name)}</div>
        <div style="font-size:13px;color:var(--text-muted);margin-top:4px;">${escapeHtml(outlet.area)}, ${escapeHtml(outlet.city)} · RID ${escapeHtml(outlet.rid)}</div>
        <div style="font-size:13px;margin-top:8px;">Phone: <strong>${escapeHtml(outlet.phone)}</strong></div>
      </div>

      <div class="card" style="cursor:pointer;" data-nav="menu">
        <strong>📖 Open Menu Manager</strong>
        <div style="font-size:12px;color:var(--text-muted);">Edit items, prices, variants &amp; add-ons</div>
      </div>

      <div class="card" style="cursor:pointer;" id="reset-demo-btn">
        <strong style="color:var(--red);">🔄 Reset Demo Data</strong>
        <div style="font-size:12px;color:var(--text-muted);">Restore all outlets, menu items, orders &amp; alerts to initial state</div>
      </div>
    </div>
  `;
}

export function bindSettingsScreen(container, ctx) {
  container.querySelector('[data-nav="menu"]').onclick = () => ctx.navigate('menu');
  document.getElementById('reset-demo-btn').onclick = async () => {
    await apiPost('/api/reset');
    showToast('Demo data restored!');
    await ctx.refreshState();
  };
}
