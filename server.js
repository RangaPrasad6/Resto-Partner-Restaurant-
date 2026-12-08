const http = require('http');
const fs = require('fs');
const path = require('path');
const { INITIAL_DATA } = require('./data/seed');

const PORT = process.env.PORT || 3000;
const STORE_PATH = path.join(__dirname, 'data', 'store.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

function loadStore() {
  try {
    if (fs.existsSync(STORE_PATH)) {
      return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    }
  } catch (err) {
    console.error('Failed to read store.json, using seed:', err);
  }
  const fresh = JSON.parse(JSON.stringify(INITIAL_DATA));
  fs.writeFileSync(STORE_PATH, JSON.stringify(fresh, null, 2));
  return fresh;
}

function saveStore(data) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2));
}

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) reject(new Error('Body too large'));
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (e) {
        reject(e);
      }
    });
  });
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

let store = loadStore();

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  try {
    // API Routes
    if (pathname === '/api/state' && req.method === 'GET') {
      return sendJson(res, 200, store);
    }

    if (pathname === '/api/reset' && req.method === 'POST') {
      store = JSON.parse(JSON.stringify(INITIAL_DATA));
      saveStore(store);
      return sendJson(res, 200, store);
    }

    // Categories
    if (pathname === '/api/categories' && req.method === 'POST') {
      const body = await parseBody(req);
      const name = String(body.name || '').trim();
      if (!name) return sendJson(res, 400, { error: 'Category name is required' });
      const cat = { id: `cat-${Date.now()}`, name, order: store.categories.length + 1 };
      store.categories.push(cat);
      saveStore(store);
      return sendJson(res, 201, cat);
    }

    // Menu Items
    if (pathname === '/api/menu-items' && req.method === 'POST') {
      const body = await parseBody(req);
      if (!body.name || !body.price) {
        return sendJson(res, 400, { error: 'Item name and price are required' });
      }
      const item = {
        id: `item-${Date.now()}`,
        categoryId: body.categoryId || store.categories[0]?.id || 'cat-1',
        name: String(body.name).trim(),
        price: Number(body.price),
        packagingFee: Number(body.packagingFee || 0),
        inclusiveGst: Boolean(body.inclusiveGst),
        type: body.type || 'veg',
        description: String(body.description || '').trim(),
        photo: body.photo || 'sandwich',
        inStock: body.inStock !== undefined ? Boolean(body.inStock) : true,
        disabled: false,
        inReview: true,
        nextAvailable: '',
        variants: Array.isArray(body.variants) ? body.variants : [],
        addonIds: Array.isArray(body.addonIds) ? body.addonIds : [],
      };
      store.menuItems.push(item);
      saveStore(store);
      return sendJson(res, 201, item);
    }

    const itemMatch = pathname.match(/^\/api\/menu-items\/([^/]+)$/);
    if (itemMatch && req.method === 'PATCH') {
      const id = itemMatch[1];
      const item = store.menuItems.find((i) => i.id === id);
      if (!item) return sendJson(res, 404, { error: 'Item not found' });
      const body = await parseBody(req);
      Object.assign(item, body);
      if (body.inStock === true) {
        item.nextAvailable = '';
        item.disabled = false;
      } else if (body.inStock === false && !item.nextAvailable) {
        item.nextAvailable = 'Next available tomorrow at 06:00 AM';
      }
      saveStore(store);
      return sendJson(res, 200, item);
    }

    if (pathname === '/api/menu-review/approve-all' && req.method === 'POST') {
      store.menuItems.forEach((i) => { i.inReview = false; });
      saveStore(store);
      return sendJson(res, 200, { ok: true });
    }

    // Add-ons
    if (pathname === '/api/addons' && req.method === 'POST') {
      const body = await parseBody(req);
      if (!body.name || body.price === undefined) {
        return sendJson(res, 400, { error: 'Add-on name and price required' });
      }
      const addon = {
        id: `add-${Date.now()}`,
        name: String(body.name).trim(),
        price: Number(body.price),
        type: body.type || 'veg',
        inStock: true,
      };
      store.addons.push(addon);
      saveStore(store);
      return sendJson(res, 201, addon);
    }

    const addonMatch = pathname.match(/^\/api\/addons\/([^/]+)$/);
    if (addonMatch && req.method === 'PATCH') {
      const addon = store.addons.find((a) => a.id === addonMatch[1]);
      if (!addon) return sendJson(res, 404, { error: 'Add-on not found' });
      const body = await parseBody(req);
      Object.assign(addon, body);
      saveStore(store);
      return sendJson(res, 200, addon);
    }

    // Orders
    if (pathname === '/api/orders' && req.method === 'POST') {
      const body = await parseBody(req);
      const order = {
        id: `SWG-${Math.floor(95000 + Math.random() * 4999)}`,
        outletId: body.outletId || 'out-1',
        customerName: body.customerName || 'Walk-in / Swiggy User',
        status: 'new',
        placedAt: 'Just now',
        prepMinutes: body.prepMinutes || 15,
        total: body.total || 258,
        paymentMode: 'Paid Online',
        items: body.items || [
          { name: '2Pc Potato Masala Sandwich With Ketchup', qty: 1, price: 99, type: 'veg' },
          { name: 'Aloo Pyaz Paratha', qty: 1, price: 89, type: 'veg' },
        ],
        riderName: null,
      };
      store.orders.unshift(order);
      saveStore(store);
      return sendJson(res, 201, order);
    }

    const orderMatch = pathname.match(/^\/api\/orders\/([^/]+)$/);
    if (orderMatch && req.method === 'PATCH') {
      const order = store.orders.find((o) => o.id === orderMatch[1]);
      if (!order) return sendJson(res, 404, { error: 'Order not found' });
      const body = await parseBody(req);
      Object.assign(order, body);
      if (body.status === 'preparing' && !order.riderName) {
        order.riderName = 'Arjun D. (Assigned)';
      }
      if (body.status === 'ready') {
        order.riderName = 'Arjun D. (At restaurant)';
      }
      if (body.status === 'delivered') {
        const outlet = store.outlets.find((o) => o.id === order.outletId);
        if (outlet) {
          outlet.ordersToday += 1;
          outlet.salesToday += order.total;
        }
      }
      saveStore(store);
      return sendJson(res, 200, order);
    }

    // Outlets & Alerts
    const outletMatch = pathname.match(/^\/api\/outlets\/([^/]+)$/);
    if (outletMatch && req.method === 'PATCH') {
      const outlet = store.outlets.find((o) => o.id === outletMatch[1]);
      if (!outlet) return sendJson(res, 404, { error: 'Outlet not found' });
      const body = await parseBody(req);
      Object.assign(outlet, body);
      if (body.phone) {
        store.alerts.forEach((a) => {
          if (a.outletId === outlet.id && a.cta === 'UPDATE PHONE NUMBER') {
            a.resolved = true;
          }
        });
      }
      saveStore(store);
      return sendJson(res, 200, outlet);
    }

    // Reviews
    const reviewMatch = pathname.match(/^\/api\/reviews\/([^/]+)$/);
    if (reviewMatch && req.method === 'PATCH') {
      const rev = store.reviews.find((r) => r.id === reviewMatch[1]);
      if (!rev) return sendJson(res, 404, { error: 'Review not found' });
      const body = await parseBody(req);
      Object.assign(rev, body);
      saveStore(store);
      return sendJson(res, 200, rev);
    }

    // Ads
    if (pathname === '/api/ads' && req.method === 'POST') {
      const body = await parseBody(req);
      const ad = {
        id: `ad-${Date.now()}`,
        name: body.name || 'Quick Visibility Campaign',
        type: body.type || 'Quick Ad',
        budgetPerDay: Number(body.budgetPerDay || 300),
        slot: body.slot || 'All Day',
        status: 'active',
        impressions: 0,
        clicks: 0,
        orders: 0,
        revenue: 0,
      };
      store.ads.unshift(ad);
      saveStore(store);
      return sendJson(res, 201, ad);
    }

    const adMatch = pathname.match(/^\/api\/ads\/([^/]+)$/);
    if (adMatch && req.method === 'PATCH') {
      const ad = store.ads.find((a) => a.id === adMatch[1]);
      if (!ad) return sendJson(res, 404, { error: 'Ad not found' });
      const body = await parseBody(req);
      Object.assign(ad, body);
      saveStore(store);
      return sendJson(res, 200, ad);
    }

    // Discounts
    if (pathname === '/api/discounts' && req.method === 'POST') {
      const body = await parseBody(req);
      const disc = {
        id: `disc-${Date.now()}`,
        code: String(body.code || 'SAVE20').toUpperCase(),
        title: body.title || '20% OFF up to ₹50',
        category: body.category || 'Percentage Discount',
        minOrder: Number(body.minOrder || 149),
        active: true,
        ordersUsed: 0,
        revenueGenerated: 0,
      };
      store.discounts.unshift(disc);
      saveStore(store);
      return sendJson(res, 201, disc);
    }

    const discMatch = pathname.match(/^\/api\/discounts\/([^/]+)$/);
    if (discMatch && req.method === 'PATCH') {
      const disc = store.discounts.find((d) => d.id === discMatch[1]);
      if (!disc) return sendJson(res, 404, { error: 'Discount not found' });
      const body = await parseBody(req);
      Object.assign(disc, body);
      saveStore(store);
      return sendJson(res, 200, disc);
    }

    // Payouts resolution
    const payoutMatch = pathname.match(/^\/api\/payouts\/([^/]+)\/resolve$/);
    if (payoutMatch && req.method === 'POST') {
      const payout = store.payouts.find((p) => p.id === payoutMatch[1]);
      if (!payout) return sendJson(res, 404, { error: 'Payout not found' });
      if (payout.pendingOrders > 0) {
        payout.orders += payout.pendingOrders;
        payout.amount += payout.pendingOrders * 285;
        payout.pendingOrders = 0;
        store.alerts.forEach((a) => {
          if (a.cta === 'RESOLVE ORDERS') a.resolved = true;
        });
        saveStore(store);
      }
      return sendJson(res, 200, payout);
    }

    // Static files
    const reqFile = pathname === '/' ? '/index.html' : pathname;
    const safePath = path.normalize(reqFile).replace(/^(\.\.[/\\])+/, '');
    const fullPath = path.join(PUBLIC_DIR, safePath);
    if (fullPath.startsWith(PUBLIC_DIR) && fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
      const ext = path.extname(fullPath);
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      return fs.createReadStream(fullPath).pipe(res);
    }

    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
  } catch (err) {
    console.error(err);
    sendJson(res, 500, { error: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`Swiggy Partner App running at http://localhost:${PORT}`);
});
