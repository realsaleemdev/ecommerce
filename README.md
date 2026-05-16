# Commerce — Full‑Stack E‑Commerce Store

A production‑shaped e‑commerce store built to spec:

- **Frontend**: React (Vite) + TailwindCSS + React Router + Zustand + Recharts
- **Backend**: Node.js + Express
- **DB**: MongoDB (Mongoose)
- **Cache**: Upstash Redis (REST) — used for refresh tokens and featured-product cache
- **Checkout**: Direct order placement (no payment gateway). 10%-off coupon auto-issued for orders over $200.
- **Theme switcher**: Emerald (default) / Sapphire / Amethyst — CSS variables, persisted in `localStorage`
- **Mobile responsive**: Hamburger nav, scaled headings, mobile card list for admin table, responsive grids/charts

---

## Project layout

```
.
├── backend/                # Express API
│   ├── src/
│   │   ├── controllers/    # auth, product, cart, coupon, payment, analytics
│   │   ├── lib/            # db, redis, cloudinary
│   │   ├── middleware/     # protectRoute, adminRoute
│   │   ├── models/         # User, Product, Order, Coupon
│   │   ├── routes/
│   │   ├── seed.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/               # Vite + React + Tailwind
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── stores/         # Zustand stores
│   │   ├── lib/axios.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css       # theme tokens (emerald/sapphire/amethyst)
│   ├── .env.example
│   └── package.json
├── docker-compose.yml
└── README.md
```

---

## 1. Run with Docker (preferred)

```bash
# from project root
copy backend\.env.example backend\.env       # Windows
copy frontend\.env.example frontend\.env     # Windows
# (or `cp` on macOS/Linux)

docker compose up --build
```

Services:
- API: http://localhost:5000
- Web: http://localhost:5173
- Mongo: `mongodb://localhost:27017/commerce`
- Redis: `redis://localhost:6379`

Seed once Mongo is up:

```bash
docker exec -it commerce_backend npm run seed
```

---

## 2. Run locally (no Docker)

You need **Node 18+**, a **MongoDB** connection (Atlas or local), and an
**Upstash Redis** REST endpoint (or a local Redis).

### Quick start — single command (recommended)

From the **repo root**, after creating `.env` files in both `backend/` and `frontend/`:

```bash
npm run install:all   # installs root, backend, and frontend deps
npm run seed          # populates sample products, admin & demo user
npm run dev           # runs BACKEND + FRONTEND together via concurrently
```

Stop with `Ctrl+C` — both servers terminate together.

### Other useful scripts

```bash
npm run dev:be        # backend only
npm run dev:fe        # frontend only
npm run kill-ports    # force-free :5000, :5173, :5174 (use if EADDRINUSE)
```

### Or run each independently

```bash
# Terminal 1
cd backend
copy .env.example .env       # edit with real secrets
npm install
npm run seed
npm run dev                  # http://localhost:5000

# Terminal 2
cd frontend
copy .env.example .env
npm install
npm run dev                  # http://localhost:5173 (proxies /api -> :5000)
```

### Notes for Windows users

- All backend scripts already use `cross-env NODE_OPTIONS=--use-system-ca`,
  which makes Node trust the Windows certificate store. This is required when
  antivirus / firewall does HTTPS inspection (otherwise MongoDB Atlas TLS
  verification fails with *"unable to verify the first certificate"*).
- If Atlas connection still fails, whitelist your IP in
  *Atlas → Network Access → Add IP Address → Allow Access From Anywhere* (or
  add your current IP).

---

## 3. Environment variables

### `backend/.env`

| Var | Description |
|---|---|
| `PORT` | API port (default 5000) |
| `NODE_ENV` | `development` or `production` |
| `CLIENT_URL` | URL of the frontend (used for CORS) |
| `MONGO_URI` | Mongo connection string (Atlas `mongodb+srv://...` or local) |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST URL (`https://<id>.upstash.io`) |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST token |
| `ACCESS_TOKEN_SECRET` | JWT secret for short-lived access tokens (15m) |
| `REFRESH_TOKEN_SECRET` | JWT secret for refresh tokens (7d, also stored in Redis) |
| `CLOUDINARY_*` | Optional. If unset, image data URIs / URLs are stored as-is |

### `frontend/.env`

| Var | Description |
|---|---|
| `VITE_API_URL` | Optional — leave empty to use the Vite dev proxy `/api` |

---

## 4. Demo accounts (after seeding)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@commerce.test` | `admin123` |
| Customer | `user@commerce.test` | `user1234` |

---

## 5. End‑to‑end test flow

1. **Login** as admin → go to `/admin` → confirm Create / Products / Analytics tabs work.
2. Star a product as **Featured** in the Products tab → reload home page → it shows up in the *Featured products* carousel (served from Redis cache).
3. **Logout**, log back in as customer.
4. Click a category card on home page (e.g. Shoes) → `/category/shoes` shows New Balance / Adidas / Stan Smith / Jordan Nike.
5. Add several items → open `/cart`:
   - Verify qty +/- and trash icon.
   - Verify *Order Summary* with “Original price” and “Total”.
   - Verify *Voucher* card with input + “Apply Code” button.
   - Verify *People also bought* renders 4 random products from DB.
6. Click **Place Order** → backend creates the order, clears the cart, and redirects to `/purchase-success`.
7. **Coupon rule**: if your order total exceeded **$200**, a 10% off coupon is auto-generated and:
   - Shown immediately on the success page with its code (e.g. `GIFT4F8K2L`)
   - Pre-filled in the *Your Available Coupon* card on next visit to `/cart`
8. Switch theme via the palette icon in the navbar; reload — theme persists.
9. Resize browser to <768px (or open DevTools mobile emulator) — hamburger menu, mobile card list for admin, scaled headings.

---

## 6. API surface (high level)

| Method | Route | Auth |
|---|---|---|
| POST | `/api/auth/signup` | public |
| POST | `/api/auth/login` | public |
| POST | `/api/auth/logout` | public (cookie) |
| POST | `/api/auth/refresh-token` | cookie |
| GET | `/api/auth/profile` | user |
| GET | `/api/products` | admin |
| GET | `/api/products/featured` | public (Redis‑cached) |
| GET | `/api/products/category/:cat` | public |
| GET | `/api/products/recommendations` | public |
| POST | `/api/products` | admin |
| PATCH | `/api/products/:id` | admin (toggle featured) |
| DELETE | `/api/products/:id` | admin |
| GET / POST / PUT / DELETE | `/api/cart` | user |
| GET | `/api/coupons` | user |
| POST | `/api/coupons/validate` | user |
| POST | `/api/payments/place-order` | user |
| GET | `/api/analytics` | admin |

---

## 7. Verification checklist

- [x] Add to cart works
- [x] Qty +/- works
- [x] Remove item works
- [x] Recommended products render on cart (random from DB via `$sample`)
- [x] Apply coupon works and total changes
- [x] Place order endpoint creates order, clears cart, returns coupon if total > $200
- [x] Success page shows order id + new coupon (if any)
- [x] After successful order > $200: 10% coupon created + visible for next purchase
- [x] Dashboard is admin-only (middleware: `protectRoute` + `adminRoute`)
- [x] Admin create / feature / delete product works
- [x] Analytics line chart loads real backend data
- [x] Redis is used (refresh tokens + featured cache)
- [x] Theme switcher works and persists (`localStorage` + `data-theme`)
