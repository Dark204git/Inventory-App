# Ledger — Product Inventory & Receipt Management App

A full-stack MERN application for managing product inventory and generating,
tracking, and printing customer receipts (POS-style). Built with Express +
Mongoose on the backend and React (Vite) + Tailwind CSS on the frontend.

## Stack

- **Backend:** Node.js, Express (ES modules), MongoDB, Mongoose
- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, lucide-react

## File Layout

```
inventory-app/
├── backend/
│   ├── config/db.js                 # Mongo connection
│   ├── models/                      # Product, Receipt, ShopProfile schemas
│   ├── controllers/                 # Business logic (stock, returns, dues, export)
│   ├── routes/                      # Express routers
│   ├── middleware/errorMiddleware.js
│   ├── utils/                       # asyncHandler, ApiError
│   ├── server.js                    # App entry point
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/                     # Axios service modules (products, receipts, shop)
    │   ├── components/               # Sidebar, ProductCard, InvoiceReceipt, SignaturePad, modals…
    │   ├── context/AppContext.jsx    # Global state: products cache, cart, toasts
    │   ├── pages/                    # Inventory, POSCart, Invoices, ShopProfile
    │   ├── App.jsx / main.jsx / index.css
    ├── tailwind.config.js
    ├── vite.config.js
    └── index.html
```

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env      # edit MONGO_URI if needed
npm install
npm run dev                # nodemon on http://localhost:5000
```

> **Transactions:** `createReceipt` and `processReturn` use Mongo sessions
> (`session.withTransaction`) so a stock decrement/restock and the
> receipt write always succeed or fail together. This requires MongoDB to
> run as a replica set (MongoDB Atlas satisfies this by default; for local
> MongoDB, run `mongod --replSet rs0` and initiate it once with
> `rs.initiate()` in the mongo shell).

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173, proxies /api to :5000
```

## Key Behaviors

- **Stock safety:** Selling more than available stock throws a 400 error and
  rolls back any partial stock decrements from the same checkout.
- **Clear Due:** `PUT /api/receipts/:id/clear-due` adds a payment; once
  `dueAmount` hits 0 the receipt flips to `Paid` automatically.
- **Returns:** `PUT /api/receipts/:id/return` accepts per-line-item
  quantities, restocks inventory, recalculates `subTotal`/`grandTotal`/
  `dueAmount`, and returns the refund value.
- **Sales export:** `GET /api/receipts/export?range=day|week|month` (or
  `?from=&to=`) returns the filtered ledger plus a totals summary; the
  frontend turns this into a downloadable `.json` file client-side.
- **Print:** The invoice detail view is wrapped in `[data-print-area]`;
  `window.print()` triggers CSS in `index.css` that hides everything else
  (`[data-no-print]`) so only the receipt prints.
- **Instant UI updates:** All mutations (add/edit/delete product, checkout,
  clear due, return) update React state/context directly after the API
  call resolves — no page reloads.
