# Resto-Partner-Restaurant-

A full-featured, mobile-first **Swiggy Restaurant Partner** web application with a Node.js REST API backend and persistent JSON storage.

## Features

- **Partner Home Dashboard**: Multi-outlet summary (`Cities | Outlets | Offline`), 4×2 quick-action grid, Critical Alerts with live resolution (e.g., updating outlet phone number), and Business Overview.
- **All Outlets & Business Details**: Outlet online/offline toggles, `Sales / Feedback / Customers` tabs, conversion funnel, and outlet-level breakdown.
- **Menu Management**:
  - Searchable menu items & add-ons, `+ Create Category`, `ITEMS OUT OF STOCK` & `ITEM DISABLED` accordions, and item availability toggles.
  - Review status banner with instant approval simulation, consumer app item preview, and floating `MENU` category quick-jumper.
  - **Add / Edit Item**: Basic details (Veg / Non-veg / Egg, photo picker, description), pricing (GST-inclusive toggle, packaging fee, live final price), custom & preset variants, and searchable **Add On** selector.
- **Live Orders**: `New`, `Preparing`, `Ready`, and `Past` order queues with full status transitions (`Accept` → `Mark Food Ready` → `Handover to Delivery Partner`) and `+ Simulate Order`.
- **Growth, Ratings, Discounts, Ads & Payouts**:
  - **Setup Ad Campaigns**: Quick Ad setup, custom targeted ads, and campaign pause/resume with metrics.
  - **Build Your Own Discounts**: Percentage discounts, SwiggyONE Exclusive offers, Delight users (`BOGO` / `DOTD`), and consumer preview.
  - **Customer Ratings**: Performance trends, top/low-rated items, and reply-to-resolve customer reviews.
  - **Payouts & Finance**: City/outlet payout cards, `Resolve pending orders` recalculation, payout history modal, and CSV report download.

## Tech Stack

- **Backend**: Node.js (`http`, `fs`, `path`) — zero external npm dependencies required
- **Frontend**: Vanilla ES Modules (`public/js/`), HTML5, CSS3
- **Storage**: Local JSON file (`data/store.json`, seeded from `data/seed.js`)

## Prerequisites

- [Node.js](https://nodejs.org/) v18+ (tested on v26.13.1)

## Setup & Run Locally

1. **Clone the repository**
   ```bash
   git clone https://github.com/RangaPrasad6/Resto-Partner-Restaurant-.git
   cd Resto-Partner-Restaurant-
   ```

2. **Start the server**
   ```bash
   node server.js
   ```
   *(Optional: pass a custom port with `PORT=4000 node server.js`)*

3. **Open the app**
   Visit **http://localhost:3000** in your browser. For the best experience, use mobile view or the centered mobile app frame on desktop.

## Project Structure

```text
├── data/
│   ├── seed.js          # Initial outlets, menu items, orders, reviews, ads, discounts, payouts
│   └── store.json       # Auto-generated runtime persistence store (gitignored)
├── public/
│   ├── index.html       # App shell
│   ├── styles.css       # Swiggy Partner mobile-first theme
│   └── js/
│       ├── app.js       # Router, state store & bottom navigation
│       ├── api.js       # Fetch helpers, formatters & modal/toast utilities
│       └── screens/
│           ├── home.js   # Home Dashboard, All Outlets & Business Details
│           ├── menu.js   # Menu Manager, Add/Edit Item, Variants & Add-ons
│           ├── orders.js # Live Order Queue & Simulator
│           └── growth.js # Ads, Discounts, Customer Ratings, Payouts & Settings
└── server.js            # Node.js HTTP server & REST API
```

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/state` | Fetch full application state |
| `POST` | `/api/reset` | Reset `data/store.json` to initial seed data |
| `POST` | `/api/categories` | Create a new menu category |
| `POST` / `PATCH` | `/api/menu-items` | Add or update a menu item & availability |
| `POST` | `/api/menu-review/approve-all` | Approve all pending menu changes |
| `POST` / `PATCH` | `/api/addons` | Create or toggle an add-on |
| `POST` / `PATCH` | `/api/orders` | Simulate a new order or advance order status |
| `PATCH` | `/api/outlets/:id` | Update outlet online status or phone number |
| `PATCH` | `/api/reviews/:id` | Reply to and resolve a customer review |
| `POST` / `PATCH` | `/api/ads` | Launch or pause an ad campaign |
| `POST` / `PATCH` | `/api/discounts` | Create or toggle a discount offer |
| `POST` | `/api/payouts/:id/resolve` | Reconcile pending orders for an outlet payout |
