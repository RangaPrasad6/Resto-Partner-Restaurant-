import { apiPatch, apiPost, closeModal, escapeHtml, foodEmoji, formatINR, openModal, showToast } from '../api.js';

function renderItemRow(item) {
  const dietClass = item.type === 'non-veg' ? 'nonveg' : item.type === 'egg' ? 'egg' : 'veg';
  return `
    <div class="menu-item-row">
      <div class="item-thumb ${item.inStock ? '' : 'oos-dim'}">
        <span>${foodEmoji(item.photo)}</span>
        ${!item.inStock ? '<span class="item-thumb-badge">🕒</span>' : '<span class="item-thumb-badge">+</span>'}
      </div>
      <div class="item-info">
        <div class="diet-icon ${dietClass}"></div>
        <div class="item-name-price">${escapeHtml(item.name)}, ${formatINR(item.price)}</div>
        ${
          !item.inStock && item.nextAvailable
            ? `<div class="item-next-avail">${escapeHtml(item.nextAvailable)}</div>`
            : ''
        }
        ${
          item.inReview
            ? `<div style="font-size:11px;color:var(--amber);font-weight:700;margin-top:3px;">⏳ In review</div>`
            : ''
        }
        <div class="item-actions-row">
          <button class="link-btn" data-preview-item="${item.id}">Preview</button>
          <button class="link-btn" data-edit-item="${item.id}">Edit</button>
        </div>
      </div>
      <label class="switch">
        <input type="checkbox" ${item.inStock && !item.disabled ? 'checked' : ''} data-toggle-item="${item.id}" />
        <span class="slider"></span>
      </label>
    </div>
  `;
}

export function renderMenuScreen(ctx) {
  const { state, ui } = ctx;
  const outlet = state.outlets.find((o) => o.id === ctx.activeOutletId) || state.outlets[0];
  const activeTab = ui.menuTab || 'items';
  const query = (ui.menuSearch || '').toLowerCase().trim();
  const expandedCats = ui.expandedCats || { 'cat-2': true, 'cat-4': true };

  const inReviewItems = state.menuItems.filter((i) => i.inReview);
  const oosItems = state.menuItems.filter((i) => !i.inStock && !i.disabled);
  const disabledItems = state.menuItems.filter((i) => i.disabled);

  const filteredItems = query
    ? state.menuItems.filter((i) => i.name.toLowerCase().includes(query))
    : state.menuItems;

  return `
    <div class="light-header">
      <div class="light-header-row">
        <div style="min-width:0;">
          <div style="font-size:17px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
            ${escapeHtml(outlet.name)}
          </div>
          <div style="font-size:12px;color:var(--text-muted);">${escapeHtml(outlet.area)}</div>
        </div>
        <button class="icon-btn" data-action="menu-more" title="Options">⋮</button>
      </div>

      <div class="pill-row" style="margin-top:12px;">
        <button class="pill ${activeTab === 'items' ? 'active' : ''}" data-menu-tab="items">Menu Items</button>
        <button class="pill ${activeTab === 'addons' ? 'active' : ''}" data-menu-tab="addons">Add-ons</button>
        <button class="pill-orange-link" data-action="create-category">+ Create Category</button>
      </div>

      <div class="search-box">
        <span>🔍</span>
        <input id="menu-search-input" value="${escapeHtml(ui.menuSearch || '')}" placeholder="Search for ${activeTab === 'items' ? 'items' : 'add-ons'}" />
        ${ui.menuSearch ? '<button class="icon-btn" style="padding:0 4px;font-size:14px;" id="clear-menu-search">✕</button>' : ''}
      </div>
    </div>

    ${
      activeTab === 'addons'
        ? renderAddonsTab(state, query)
        : `
      ${
        inReviewItems.length > 0
          ? `
        <div class="review-banner" style="margin:0;border-radius:0;">
          <div>
            <div class="review-banner-text">Your menu changes are currently in review.</div>
            <button class="link-btn" style="margin-top:2px;" data-action="view-review">View Details (${inReviewItems.length})</button>
          </div>
          <button class="icon-btn" style="color:var(--amber);" data-action="view-review">ⓘ</button>
        </div>
      `
          : ''
      }

      <div class="status-bar oos" data-toggle-section="oos">
        <span>🔴 &nbsp; ${oosItems.length} ITEMS OUT OF STOCK</span>
        <span>${ui.showOos ? '⌃' : '⌄'}</span>
      </div>
      ${
        ui.showOos
          ? `<div style="background:#fff;padding:0 16px;">${
              oosItems.length
                ? oosItems.map(renderItemRow).join('')
                : '<p style="padding:12px 0;font-size:13px;color:var(--text-muted);">No items out of stock</p>'
            }</div>`
          : ''
      }

      <div class="status-bar disabled" data-toggle-section="disabled">
        <span>✖ &nbsp; ${disabledItems.length} ITEM${disabledItems.length === 1 ? '' : 'S'} DISABLED</span>
        <span>${ui.showDisabled ? '⌃' : '⌄'}</span>
      </div>
      ${
        ui.showDisabled
          ? `<div style="background:#fff;padding:0 16px;">${
              disabledItems.length
                ? disabledItems.map(renderItemRow).join('')
                : '<p style="padding:12px 0;font-size:13px;color:var(--text-muted);">No disabled items</p>'
            }</div>`
          : ''
      }

      ${state.categories
        .map((cat) => {
          const catItems = filteredItems.filter((i) => i.categoryId === cat.id);
          const isOpen = query ? catItems.length > 0 : Boolean(expandedCats[cat.id]);
          return `
            <div class="category-card" id="cat-anchor-${cat.id}">
              <div class="category-header" data-toggle-cat="${cat.id}">
                <div class="category-title">
                  <span>${escapeHtml(cat.name)}</span>
                  <span style="font-size:12px;color:var(--text-muted);font-weight:500;">(${catItems.length})</span>
                  <span style="font-size:14px;">${isOpen ? '⌃' : '⌄'}</span>
                </div>
                <button class="icon-btn" style="background:#f3f4f6;width:30px;height:30px;font-size:14px;" data-add-in-cat="${cat.id}" title="Add item">＋</button>
              </div>
              ${
                isOpen
                  ? `
                <div class="category-body">
                  <button class="add-item-inline" data-add-in-cat="${cat.id}">
                    <span class="add-plus-box">+</span>
                    <span>Add an item</span>
                  </button>
                  ${catItems.map(renderItemRow).join('')}
                </div>
              `
                  : ''
              }
            </div>
          `;
        })
        .join('')}

      <button class="fab-menu" id="fab-menu-btn">
        <span style="font-size:16px;">📖</span>
        <span>MENU</span>
      </button>
    `
    }
  `;
}

function renderAddonsTab(state, query) {
  const list = query
    ? state.addons.filter((a) => a.name.toLowerCase().includes(query))
    : state.addons;

  return `
    <div class="section-pad">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div>
          <div class="section-heading">Manage Add-ons</div>
          <div class="section-sub">Attachable extras across your menu items</div>
        </div>
        <button class="btn-orange" style="width:auto;padding:8px 14px;font-size:12px;" data-action="create-addon">+ New Add-on</button>
      </div>

      <div class="card" style="padding:4px 16px;">
        ${list
          .map(
            (a) => `
          <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid #f1f3f5;">
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="diet-icon ${a.type === 'non-veg' ? 'nonveg' : 'veg'}" style="margin:0;"></div>
              <div>
                <div style="font-weight:600;font-size:14px;">${escapeHtml(a.name)}</div>
                <div style="font-size:12px;color:var(--text-muted);">${formatINR(a.price)}</div>
              </div>
            </div>
            <label class="switch">
              <input type="checkbox" ${a.inStock ? 'checked' : ''} data-toggle-addon="${a.id}" />
              <span class="slider"></span>
            </label>
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `;
}

export function bindMenuScreen(container, ctx) {
  const { state, ui, navigate, refreshState } = ctx;

  container.querySelectorAll('[data-menu-tab]').forEach((el) => {
    el.addEventListener('click', () => {
      ui.menuTab = el.dataset.menuTab;
      ctx.render();
    });
  });

  const searchInput = document.getElementById('menu-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      ui.menuSearch = e.target.value;
      ctx.render();
      const el = document.getElementById('menu-search-input');
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });
  }
  const clearBtn = document.getElementById('clear-menu-search');
  if (clearBtn) {
    clearBtn.onclick = () => {
      ui.menuSearch = '';
      ctx.render();
    };
  }

  container.querySelectorAll('[data-toggle-section]').forEach((el) => {
    el.addEventListener('click', () => {
      if (el.dataset.toggleSection === 'oos') ui.showOos = !ui.showOos;
      if (el.dataset.toggleSection === 'disabled') ui.showDisabled = !ui.showDisabled;
      ctx.render();
    });
  });

  container.querySelectorAll('[data-toggle-cat]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-add-in-cat]')) return;
      ui.expandedCats = ui.expandedCats || { 'cat-2': true, 'cat-4': true };
      const id = el.dataset.toggleCat;
      ui.expandedCats[id] = !ui.expandedCats[id];
      ctx.render();
    });
  });

  container.querySelectorAll('[data-add-in-cat]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      ui.itemDraft = {
        id: null,
        categoryId: el.dataset.addInCat,
        name: '',
        price: '',
        packagingFee: 0,
        inclusiveGst: false,
        type: 'veg',
        description: '',
        photo: 'sandwich',
        variants: [],
        addonIds: ['add-1', 'add-2', 'add-3'],
      };
      navigate('add-item');
    });
  });

  container.querySelectorAll('[data-edit-item]').forEach((el) => {
    el.addEventListener('click', () => {
      const item = state.menuItems.find((i) => i.id === el.dataset.editItem);
      if (!item) return;
      ui.itemDraft = JSON.parse(JSON.stringify(item));
      navigate('add-item');
    });
  });

  container.querySelectorAll('[data-preview-item]').forEach((el) => {
    el.addEventListener('click', () => {
      const item = state.menuItems.find((i) => i.id === el.dataset.previewItem);
      if (!item) return;
      const itemAddons = state.addons.filter((a) => (item.addonIds || []).includes(a.id));
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3>Consumer App Preview</h3>
          <button class="icon-btn" id="close-m">✕</button>
        </div>
        <div class="card">
          <div style="display:flex;gap:12px;align-items:center;">
            <div class="item-thumb" style="width:72px;height:72px;font-size:34px;">${foodEmoji(item.photo)}</div>
            <div>
              <div class="diet-icon ${item.type === 'egg' ? 'egg' : item.type === 'non-veg' ? 'nonveg' : 'veg'}"></div>
              <div style="font-weight:800;font-size:16px;">${escapeHtml(item.name)}</div>
              <div style="font-weight:700;font-size:15px;margin-top:2px;">${formatINR(item.price + (item.packagingFee || 0))}</div>
            </div>
          </div>
          ${item.description ? `<p style="font-size:13px;color:var(--text-muted);margin-top:10px;">${escapeHtml(item.description)}</p>` : ''}
          ${
            item.variants?.length
              ? `<div style="margin-top:12px;border-top:1px solid var(--border);padding-top:10px;">
                  <div style="font-weight:700;font-size:13px;margin-bottom:6px;">Variants</div>
                  ${item.variants
                    .map(
                      (v) => `<div style="font-size:12px;color:var(--text-muted);">${escapeHtml(v.group)}: ${v.options
                        .map((o) => `${escapeHtml(o.label)} (${formatINR(o.price)})`)
                        .join(', ')}</div>`
                    )
                    .join('')}
                </div>`
              : ''
          }
          ${
            itemAddons.length
              ? `<div style="margin-top:12px;border-top:1px solid var(--border);padding-top:10px;">
                  <div style="font-weight:700;font-size:13px;margin-bottom:6px;">Add-ons</div>
                  ${itemAddons
                    .map((a) => `<div style="font-size:12px;display:flex;justify-content:space-between;padding:2px 0;"><span>${escapeHtml(a.name)}</span><span>+${formatINR(a.price)}</span></div>`)
                    .join('')}
                </div>`
              : ''
          }
        </div>
      `, () => {
        document.getElementById('close-m').onclick = closeModal;
      });
    });
  });

  container.querySelectorAll('[data-toggle-item]').forEach((chk) => {
    chk.addEventListener('change', async () => {
      await apiPatch(`/api/menu-items/${chk.dataset.toggleItem}`, {
        inStock: chk.checked,
        disabled: false,
      });
      showToast(chk.checked ? 'Item marked In Stock' : 'Item marked Out of Stock');
      await refreshState();
    });
  });

  container.querySelectorAll('[data-toggle-addon]').forEach((chk) => {
    chk.addEventListener('change', async () => {
      await apiPatch(`/api/addons/${chk.dataset.toggleAddon}`, { inStock: chk.checked });
      showToast(chk.checked ? 'Add-on enabled' : 'Add-on marked out of stock');
      await refreshState();
    });
  });

  const createCatBtn = container.querySelector('[data-action="create-category"]');
  if (createCatBtn) {
    createCatBtn.onclick = () => {
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3>Create Category</h3>
          <button class="icon-btn" id="close-m">✕</button>
        </div>
        <input class="form-field" id="new-cat-name" placeholder="e.g., Beverages, Desserts, Thalis" />
        <button class="btn-orange" style="margin-top:14px;" id="save-cat-btn">Create Category</button>
      `, () => {
        document.getElementById('close-m').onclick = closeModal;
        document.getElementById('save-cat-btn').onclick = async () => {
          const name = document.getElementById('new-cat-name').value.trim();
          if (!name) return;
          const cat = await apiPost('/api/categories', { name });
          ui.expandedCats = ui.expandedCats || {};
          ui.expandedCats[cat.id] = true;
          closeModal();
          showToast(`Category "${name}" created`);
          await refreshState();
        };
      });
    };
  }

  const createAddonBtn = container.querySelector('[data-action="create-addon"]');
  if (createAddonBtn) {
    createAddonBtn.onclick = () => openCreateAddonModal(ctx);
  }

  container.querySelectorAll('[data-action="view-review"]').forEach((el) => {
    el.onclick = () => {
      const pending = state.menuItems.filter((i) => i.inReview);
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3>Changes in Review</h3>
          <button class="icon-btn" id="close-m">✕</button>
        </div>
        <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">Swiggy catalog team reviews new items &amp; price edits within 15 minutes.</p>
        ${pending
          .map(
            (i) => `<div class="card" style="padding:12px;margin-bottom:8px;">
            <div style="font-weight:700;font-size:14px;">${escapeHtml(i.name)}</div>
            <div style="font-size:12px;color:var(--text-muted);">Price: ${formatINR(i.price)} · Pending approval</div>
          </div>`
          )
          .join('')}
        <button class="btn-orange" style="margin-top:8px;" id="approve-all-btn">Simulate Instant Approval</button>
      `, () => {
        document.getElementById('close-m').onclick = closeModal;
        document.getElementById('approve-all-btn').onclick = async () => {
          await apiPost('/api/menu-review/approve-all');
          closeModal();
          showToast('All pending menu changes approved!');
          await refreshState();
        };
      });
    };
  });

  const fab = document.getElementById('fab-menu-btn');
  if (fab) {
    fab.onclick = () => {
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3>Jump to Category</h3>
          <button class="icon-btn" id="close-m">✕</button>
        </div>
        ${state.categories
          .map((c) => {
            const count = state.menuItems.filter((i) => i.categoryId === c.id).length;
            return `<div style="display:flex;justify-content:space-between;padding:12px 4px;border-bottom:1px solid var(--border);cursor:pointer;" data-jump-cat="${c.id}">
              <span style="font-weight:700;">${escapeHtml(c.name)}</span>
              <span style="color:var(--text-muted);font-weight:600;">${count} items</span>
            </div>`;
          })
          .join('')}
      `, (root) => {
        document.getElementById('close-m').onclick = closeModal;
        root.querySelectorAll('[data-jump-cat]').forEach((row) => {
          row.onclick = () => {
            const cid = row.dataset.jumpCat;
            ui.expandedCats = ui.expandedCats || {};
            ui.expandedCats[cid] = true;
            closeModal();
            ctx.render();
            document.getElementById(`cat-anchor-${cid}`)?.scrollIntoView({ behavior: 'smooth' });
          };
        });
      });
    };
  }
}

function openCreateAddonModal(ctx) {
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
      <h3>Create New Add-on</h3>
      <button class="icon-btn" id="close-m">✕</button>
    </div>
    <input class="form-field" id="addon-name-in" placeholder="Add-on name (e.g., Extra Cheese)" style="margin-bottom:10px;" />
    <input class="form-field" id="addon-price-in" type="number" placeholder="Price in ₹ (e.g., 25)" />
    <button class="btn-orange" style="margin-top:14px;" id="save-addon-btn">Save Add-on</button>
  `, () => {
    document.getElementById('close-m').onclick = closeModal;
    document.getElementById('save-addon-btn').onclick = async () => {
      const name = document.getElementById('addon-name-in').value.trim();
      const price = Number(document.getElementById('addon-price-in').value);
      if (!name || Number.isNaN(price)) return;
      await apiPost('/api/addons', { name, price, type: 'veg' });
      closeModal();
      showToast(`Add-on "${name}" added`);
      await ctx.refreshState();
    };
  });
}

export function renderAddItemScreen(ctx) {
  const { state, ui } = ctx;
  const d = ui.itemDraft || {
    categoryId: state.categories[0]?.id,
    name: '',
    price: '',
    packagingFee: 0,
    inclusiveGst: false,
    type: 'veg',
    description: '',
    photo: 'sandwich',
    variants: [],
    addonIds: [],
  };
  const cat = state.categories.find((c) => c.id === d.categoryId);
  const basePrice = Number(d.price) || 0;
  const packFee = Number(d.packagingFee) || 0;
  const finalPrice = basePrice + packFee;
  const canSave = String(d.name).trim().length > 0 && basePrice > 0;
  const selectedAddons = state.addons.filter((a) => (d.addonIds || []).includes(a.id));

  return `
    <div class="light-header">
      <div class="light-header-row">
        <div style="display:flex;align-items:center;gap:10px;">
          <button class="icon-btn" data-nav="menu">&larr;</button>
          <div>
            <div style="font-size:17px;font-weight:700;">${d.id ? 'Edit Item' : 'Add an Item'}</div>
            <div style="font-size:12px;color:var(--text-muted);">In ${escapeHtml(cat?.name || 'Menu')}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="section-pad">
      <div class="card">
        <div class="section-heading" style="margin-bottom:12px;">Basic Details</div>
        <div style="display:flex;gap:12px;align-items:flex-start;">
          <div style="flex:1;">
            <input class="form-field" id="item-name-input" value="${escapeHtml(d.name)}" placeholder="Type Item name*" />
            <div style="font-size:12px;font-weight:600;margin:12px 0 8px;">Item type*</div>
            <div class="pill-row">
              <button class="pill ${d.type === 'veg' ? 'active' : ''}" data-pick-type="veg">🟢 Veg</button>
              <button class="pill ${d.type === 'non-veg' ? 'active' : ''}" data-pick-type="non-veg">🔺 Non-veg</button>
              <button class="pill ${d.type === 'egg' ? 'active' : ''}" data-pick-type="egg">🥚 Egg</button>
            </div>
          </div>
          <div class="dashed-photo-box" id="pick-photo-btn">
            <span style="font-size:24px;">${foodEmoji(d.photo)}</span>
            <span style="font-size:10px;margin-top:2px;">${d.photo ? 'PHOTO' : 'ADD PHOTO'}</span>
          </div>
        </div>

        <div style="margin-top:14px;border-top:1px dashed var(--border);padding-top:12px;">
          ${
            ui.showDescInput || d.description
              ? `<textarea class="form-field" id="item-desc-input" rows="2" placeholder="Describe ingredients, portion size, taste...">${escapeHtml(d.description)}</textarea>`
              : `<button class="pill-orange-link" style="margin-left:0;" id="open-desc-btn">+ Add a description</button>
                 <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">Items with clear descriptions are twice as likely to be ordered</div>`
          }
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <span class="section-heading">Item Pricing</span>
          <span style="font-size:12px;color:var(--text-muted);">Your GST Info ⓘ</span>
        </div>
        <input class="form-field" id="item-price-input" type="number" value="${escapeHtml(d.price)}" placeholder="Item Price* (₹)" />
        <label style="display:flex;align-items:flex-start;gap:10px;margin-top:12px;cursor:pointer;">
          <input type="checkbox" id="item-gst-check" ${d.inclusiveGst ? 'checked' : ''} style="margin-top:3px;accent-color:var(--orange);width:16px;height:16px;" />
          <div>
            <div style="font-size:13px;font-weight:700;">This price is inclusive of GST</div>
            <div style="font-size:12px;color:var(--text-muted);">Mark if this is a packed item e.g Coldrink</div>
          </div>
        </label>

        <div style="margin-top:12px;border-top:1px dashed var(--border);padding-top:12px;">
          ${
            ui.showPackInput || d.packagingFee > 0
              ? `<label style="font-size:12px;font-weight:600;">Packaging Fee (₹)</label>
                 <input class="form-field" id="item-pack-input" type="number" value="${d.packagingFee}" style="margin-top:4px;" />`
              : `<button class="pill-orange-link" style="margin-left:0;" id="open-pack-btn">+ Add packaging fee</button>
                 <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">Customers avoid ordering items that have high packaging fees.</div>`
          }
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;border-top:1px solid var(--border);">
          <div>
            <div style="font-size:14px;font-weight:700;">Final item price</div>
            <div style="font-size:12px;color:var(--text-muted);">Item price + Item Packaging charge</div>
          </div>
          <div style="font-size:18px;font-weight:800;">${formatINR(finalPrice)}</div>
        </div>
      </div>

      <div class="card">
        <div class="section-heading" style="margin-bottom:10px;">Customisations</div>
        <div style="font-size:14px;font-weight:700;">Include variants</div>
        <div style="font-size:12px;color:var(--text-muted);margin-bottom:10px;">Customers can choose exactly one of the defined variations</div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
          <button class="btn-outline" style="text-align:left;" data-preset-var="Quantity">
            <div style="font-weight:700;">Quantity &rsaquo;</div>
            <div style="font-size:11px;color:var(--text-muted);">Small, Medium, Large</div>
          </button>
          <button class="btn-outline" style="text-align:left;" data-preset-var="Preparation type">
            <div style="font-weight:700;">Preparation type &rsaquo;</div>
            <div style="font-size:11px;color:var(--text-muted);">Boneless, With bone</div>
          </button>
        </div>
        ${
          d.variants?.length
            ? d.variants
                .map(
                  (v, idx) => `
              <div style="background:#f8fafc;border:1px solid var(--border);border-radius:10px;padding:10px;margin-bottom:8px;">
                <div style="display:flex;justify-content:space-between;font-weight:700;font-size:13px;">
                  <span>${escapeHtml(v.group)}</span>
                  <button class="link-btn" style="color:var(--red);" data-remove-var="${idx}">Remove</button>
                </div>
                <div style="font-size:12px;color:var(--text-muted);margin-top:4px;">
                  ${v.options.map((o) => `${escapeHtml(o.label)} (${formatINR(o.price)})`).join(' · ')}
                </div>
              </div>
            `
                )
                .join('')
            : ''
        }
        <button class="pill-orange-link" style="margin-left:0;margin-bottom:16px;display:block;" id="create-custom-var">+ Create my own variant</button>

        <div style="border-top:1px solid var(--border);padding-top:14px;">
          <div style="font-size:14px;font-weight:700;">Include add-ons</div>
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:10px;">Additional items that customers can buy with this dish</div>

          <div class="card" style="padding:12px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;" id="open-addon-picker">
            <div>
              <div style="font-weight:700;font-size:14px;">✅ Add On (${selectedAddons.length})</div>
              <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">
                ${selectedAddons.length ? selectedAddons.map((a) => escapeHtml(a.name)).join(', ') : 'Tap to select add-ons'}
              </div>
            </div>
            <span>&rsaquo;</span>
          </div>

          <div style="background:#eef2ff;padding:10px 12px;border-radius:10px;font-size:12px;color:#3730a3;">
            💵 Elevate your average order value by adding Add-ons with your item
          </div>
        </div>
      </div>
    </div>

    <div class="sticky-footer-bar">
      <button class="btn-orange" id="save-item-btn" ${canSave ? '' : 'disabled'}>Save &amp; Submit for review</button>
    </div>
  `;
}

export function bindAddItemScreen(container, ctx) {
  const { state, ui, navigate, refreshState } = ctx;
  const d = ui.itemDraft;

  container.querySelector('[data-nav="menu"]').onclick = () => navigate('menu');

  const nameIn = document.getElementById('item-name-input');
  nameIn.oninput = (e) => {
    d.name = e.target.value;
    const btn = document.getElementById('save-item-btn');
    btn.disabled = !(d.name.trim() && Number(d.price) > 0);
  };

  const priceIn = document.getElementById('item-price-input');
  priceIn.oninput = (e) => {
    d.price = e.target.value;
    ctx.render();
    const el = document.getElementById('item-price-input');
    if (el) {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  };

  container.querySelectorAll('[data-pick-type]').forEach((btn) => {
    btn.onclick = () => {
      d.type = btn.dataset.pickType;
      ctx.render();
    };
  });

  document.getElementById('item-gst-check').onchange = (e) => {
    d.inclusiveGst = e.target.checked;
  };

  const openDesc = document.getElementById('open-desc-btn');
  if (openDesc) {
    openDesc.onclick = () => {
      ui.showDescInput = true;
      ctx.render();
    };
  }
  const descIn = document.getElementById('item-desc-input');
  if (descIn) {
    descIn.oninput = (e) => {
      d.description = e.target.value;
    };
  }

  const openPack = document.getElementById('open-pack-btn');
  if (openPack) {
    openPack.onclick = () => {
      ui.showPackInput = true;
      ctx.render();
    };
  }
  const packIn = document.getElementById('item-pack-input');
  if (packIn) {
    packIn.oninput = (e) => {
      d.packagingFee = Number(e.target.value) || 0;
      ctx.render();
      const el = document.getElementById('item-pack-input');
      if (el) el.focus();
    };
  }

  document.getElementById('pick-photo-btn').onclick = () => {
    const photos = ['sandwich', 'paratha', 'dosa', 'pakoda', 'combo', 'egg_sandwich', 'dessert', 'beverage'];
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3>Select Dish Photo</h3>
        <button class="icon-btn" id="close-m">✕</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;">
        ${photos
          .map(
            (p) => `<button class="btn-outline" style="font-size:28px;padding:12px;" data-photo="${p}">${foodEmoji(p)}</button>`
          )
          .join('')}
      </div>
    `, (root) => {
      document.getElementById('close-m').onclick = closeModal;
      root.querySelectorAll('[data-photo]').forEach((b) => {
        b.onclick = () => {
          d.photo = b.dataset.photo;
          closeModal();
          ctx.render();
        };
      });
    });
  };

  container.querySelectorAll('[data-preset-var]').forEach((btn) => {
    btn.onclick = () => {
      const group = btn.dataset.presetVar;
      const base = Number(d.price) || 120;
      const options =
        group === 'Quantity'
          ? [
              { label: 'Regular', price: base },
              { label: 'Large', price: base + 60 },
            ]
          : [
              { label: 'Classic', price: base },
              { label: 'Special', price: base + 40 },
            ];
      d.variants = [...(d.variants || []), { group, options }];
      ctx.render();
    };
  });

  container.querySelectorAll('[data-remove-var]').forEach((btn) => {
    btn.onclick = () => {
      d.variants.splice(Number(btn.dataset.removeVar), 1);
      ctx.render();
    };
  });

  document.getElementById('create-custom-var').onclick = () => {
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3>Create Custom Variant</h3>
        <button class="icon-btn" id="close-m">✕</button>
      </div>
      <input class="form-field" id="var-group" placeholder="Group name (e.g., Spice Level)" style="margin-bottom:10px;" />
      <input class="form-field" id="var-opt1" placeholder="Option 1 (e.g., Mild)" style="margin-bottom:8px;" />
      <input class="form-field" id="var-opt2" placeholder="Option 2 (e.g., Extra Spicy)" style="margin-bottom:8px;" />
      <button class="btn-orange" id="save-var-btn">Add Variant</button>
    `, () => {
      document.getElementById('close-m').onclick = closeModal;
      document.getElementById('save-var-btn').onclick = () => {
        const group = document.getElementById('var-group').value.trim() || 'Choice';
        const o1 = document.getElementById('var-opt1').value.trim() || 'Option 1';
        const o2 = document.getElementById('var-opt2').value.trim() || 'Option 2';
        const base = Number(d.price) || 100;
        d.variants = [...(d.variants || []), { group, options: [{ label: o1, price: base }, { label: o2, price: base + 20 }] }];
        closeModal();
        ctx.render();
      };
    });
  };

  document.getElementById('open-addon-picker').onclick = () => {
    let tempSelected = new Set(d.addonIds || []);
    let filterText = '';

    const renderPicker = () => {
      const list = state.addons.filter((a) => a.name.toLowerCase().includes(filterText.toLowerCase()));
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3>Add On</h3>
          <button class="icon-btn" id="close-m">✕</button>
        </div>
        <div class="search-box" style="margin-top:0;margin-bottom:12px;">
          <span>🔍</span>
          <input id="addon-modal-search" value="${escapeHtml(filterText)}" placeholder="Search add-on name" />
        </div>
        <div style="max-height:46vh;overflow-y:auto;">
          ${list
            .map(
              (a) => `
            <label style="display:flex;align-items:center;justify-content:space-between;padding:11px 0;border-bottom:1px solid #f1f3f5;cursor:pointer;">
              <div style="display:flex;align-items:center;gap:10px;">
                <div class="diet-icon veg" style="margin:0;"></div>
                <span style="font-size:14px;font-weight:600;">${escapeHtml(a.name)}</span>
              </div>
              <div style="display:flex;align-items:center;gap:12px;">
                <span style="font-weight:700;font-size:14px;">${formatINR(a.price)}</span>
                <input type="checkbox" data-pick-addon="${a.id}" ${tempSelected.has(a.id) ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--orange);" />
              </div>
            </label>
          `
            )
            .join('')}
        </div>
        <div style="font-size:12px;color:var(--text-muted);margin:12px 0;">
          Couldn't find your desired add-on? Add a new one to your list from the add-on section.
        </div>
        <button class="btn-orange" id="confirm-addons-btn">Confirm (${tempSelected.size})</button>
      `, (root) => {
        document.getElementById('close-m').onclick = closeModal;
        const sIn = document.getElementById('addon-modal-search');
        sIn.oninput = (e) => {
          filterText = e.target.value;
          renderPicker();
          const f = document.getElementById('addon-modal-search');
          if (f) {
            f.focus();
            f.setSelectionRange(f.value.length, f.value.length);
          }
        };
        root.querySelectorAll('[data-pick-addon]').forEach((chk) => {
          chk.onchange = () => {
            if (chk.checked) tempSelected.add(chk.dataset.pickAddon);
            else tempSelected.delete(chk.dataset.pickAddon);
            document.getElementById('confirm-addons-btn').textContent = `Confirm (${tempSelected.size})`;
          };
        });
        document.getElementById('confirm-addons-btn').onclick = () => {
          d.addonIds = Array.from(tempSelected);
          closeModal();
          ctx.render();
        };
      });
    };
    renderPicker();
  };

  document.getElementById('save-item-btn').onclick = async () => {
    if (!d.name.trim() || !Number(d.price)) return;
    if (d.id) {
      await apiPatch(`/api/menu-items/${d.id}`, { ...d, price: Number(d.price), inReview: true });
      showToast('Item updated & submitted for review');
    } else {
      await apiPost('/api/menu-items', { ...d, price: Number(d.price) });
      showToast('Item added & submitted for review');
    }
    ui.showDescInput = false;
    ui.showPackInput = false;
    await refreshState(false);
    navigate('menu');
  };
}
