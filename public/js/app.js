import { apiGet } from './api.js';
import {
  bindBusinessDetailsScreen,
  bindHomeScreen,
  bindOutletsScreen,
  renderBusinessDetailsScreen,
  renderHomeScreen,
  renderOutletsScreen,
} from './screens/home.js';
import { bindAddItemScreen, bindMenuScreen, renderAddItemScreen, renderMenuScreen } from './screens/menu.js';
import { bindOrdersScreen, renderOrdersScreen } from './screens/orders.js';
import {
  bindAdsScreen,
  bindDiscountsScreen,
  bindGrowthScreen,
  bindPayoutsScreen,
  bindRatingsScreen,
  bindSettingsScreen,
  renderAdsScreen,
  renderDiscountsScreen,
  renderGrowthScreen,
  renderPayoutsScreen,
  renderRatingsScreen,
  renderSettingsScreen,
} from './screens/growth.js';

const ctx = {
  state: null,
  screen: 'home',
  activeOutletId: 'out-1',
  ui: {
    menuTab: 'items',
    menuSearch: '',
    expandedCats: { 'cat-2': true, 'cat-4': true },
    ordersTab: 'new',
    outletsBizTab: 'sales',
    payoutTab: 'overview',
    ratingPeriod: 'This week',
  },
  navigate(screen) {
    ctx.screen = screen;
    ctx.render();
    document.getElementById('screen-container').scrollTop = 0;
  },
  setActiveOutlet(id) {
    ctx.activeOutletId = id;
  },
  setOrdersTab(tab) {
    ctx.ui.ordersTab = tab;
  },
  async refreshState(shouldRender = true) {
    ctx.state = await apiGet('/api/state');
    if (shouldRender) ctx.render();
  },
  render() {
    if (!ctx.state) return;
    const container = document.getElementById('screen-container');
    const screens = {
      home: [renderHomeScreen, bindHomeScreen],
      outlets: [renderOutletsScreen, bindOutletsScreen],
      'business-details': [renderBusinessDetailsScreen, bindBusinessDetailsScreen],
      menu: [renderMenuScreen, bindMenuScreen],
      'add-item': [renderAddItemScreen, bindAddItemScreen],
      orders: [renderOrdersScreen, bindOrdersScreen],
      growth: [renderGrowthScreen, bindGrowthScreen],
      ads: [renderAdsScreen, bindAdsScreen],
      discounts: [renderDiscountsScreen, bindDiscountsScreen],
      ratings: [renderRatingsScreen, bindRatingsScreen],
      payouts: [renderPayoutsScreen, bindPayoutsScreen],
      settings: [renderSettingsScreen, bindSettingsScreen],
    };

    const [renderFn, bindFn] = screens[ctx.screen] || screens.home;
    container.innerHTML = renderFn(ctx);
    bindFn(container, ctx);
    renderBottomNav();
  },
};

function renderBottomNav() {
  const nav = document.getElementById('bottom-nav');
  if (ctx.screen === 'add-item') {
    nav.style.display = 'none';
    return;
  }
  nav.style.display = 'flex';
  const newOrdersCount = ctx.state.orders.filter((o) => o.status === 'new').length;

  nav.innerHTML = `
    <button class="nav-item ${ctx.screen === 'home' ? 'active' : ''}" data-bnav="home">
      <span style="font-size:18px;">🏠</span>
      <span>Home</span>
    </button>
    <button class="nav-item ${ctx.screen === 'menu' ? 'active' : ''}" data-bnav="menu">
      <span style="font-size:18px;">📖</span>
      <span>Menu</span>
    </button>
    <button class="nav-center-orders ${ctx.screen === 'orders' ? 'active' : ''}" data-bnav="orders">
      <div class="nav-center-circle">
        🛍️
        ${newOrdersCount > 0 ? `<span class="order-count-badge">${newOrdersCount}</span>` : ''}
      </div>
      <span style="margin-top:2px;">Orders</span>
    </button>
    <button class="nav-item ${['growth', 'ads', 'discounts'].includes(ctx.screen) ? 'active' : ''}" data-bnav="growth">
      <span style="font-size:18px;">🚀</span>
      <span>Growth</span>
    </button>
    <button class="nav-item ${ctx.screen === 'settings' ? 'active' : ''}" data-bnav="settings">
      <span style="font-size:18px;">⚙️</span>
      <span>Settings</span>
    </button>
  `;

  nav.querySelectorAll('[data-bnav]').forEach((btn) => {
    btn.onclick = () => ctx.navigate(btn.dataset.bnav);
  });
}

(async function init() {
  await ctx.refreshState();
})();
