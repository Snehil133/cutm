# CUTM E-Commerce

Full-stack e-commerce platform for Centurion University production units.

## Tech Stack
- **Backend**: Node.js · Express · PostgreSQL · JWT
- **Frontend**: React 18 · Vite · TanStack Query · Zustand · Tailwind CSS

## Project Structure
```
cutm-ecommerce/
├── backend/
│   ├── migrations/
│   │   └── 001_schema.sql          # Full DB schema + seed data
│   └── src/
│       ├── db/pool.js              # PostgreSQL connection pool
│       ├── middleware/auth.js      # JWT + role guards
│       ├── controllers/
│       │   ├── authController.js   # Register / Login / Me
│       │   ├── productController.js
│       │   ├── cartController.js
│       │   └── orderController.js  # Atomic order placement
│       ├── routes/index.js         # All REST routes
│       └── index.js                # Express entry point
│
└── frontend/
    └── src/
        ├── lib/
        │   ├── api.js              # Axios client + all API calls
        │   └── authStore.js        # Zustand auth (persisted)
        ├── hooks/useApi.js         # TanStack Query hooks
        ├── components/layout/
        │   └── Navbar.jsx
        └── pages/
            ├── HomePage.jsx        # Project dashboard + units + products
            ├── ProductsPage.jsx    # Listing with unit filter + search
            ├── ProductDetailPage.jsx
            ├── CartPage.jsx        # Cart with quantity controls
            ├── CheckoutPage.jsx    # Address + payment + place order
            ├── OrdersPage.jsx      # Order history
            ├── OrderDetailPage.jsx # Customer dashboard + delivery tracker
            ├── AdminDashboardPage.jsx  # Admin: stats + manage orders
            └── AuthPages.jsx       # Login + Register
```

## Setup

### 1. Database
```bash
createdb cutm_ecommerce
psql cutm_ecommerce < backend/migrations/001_schema.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env   # fill in DB credentials
npm install
npm run dev            # http://localhost:4000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/register | — | Register new user |
| POST | /api/auth/login | — | Login → JWT |
| GET | /api/auth/me | ✓ | Current user |
| GET | /api/units | — | List all units |
| GET | /api/products | — | List products (filter: unit_id, search) |
| GET | /api/products/:id | — | Single product |
| POST | /api/products | Admin | Create product |
| GET | /api/cart | ✓ | Get cart with totals |
| POST | /api/cart | ✓ | Add item |
| PUT | /api/cart/:id | ✓ | Update quantity |
| DELETE | /api/cart/:id | ✓ | Remove item |
| POST | /api/orders | ✓ | Place order (atomic) |
| GET | /api/orders | ✓ | My orders |
| GET | /api/orders/:id | ✓ | Order + items + tracking |
| POST | /api/orders/:id/cancel | ✓ | Cancel order |
| GET | /api/admin/dashboard | Admin | Stats + recent orders |
| GET | /api/admin/orders | Admin | All orders paginated |
| PUT | /api/admin/orders/:id/delivery | Admin | Update delivery stage |
| GET | /api/addresses | ✓ | My addresses |
| POST | /api/addresses | ✓ | Add address |
| GET | /api/notifications | ✓ | My notifications |

## Key Design Decisions

1. **Atomic order placement** — stock check, deduction, order creation, delivery tracking init, cart clear, and notification all happen in a single PostgreSQL transaction. Either all succeed or all roll back.

2. **Snapshot pricing** — `order_items.unit_price` stores the price at time of purchase. Product price changes don't affect past orders.

3. **Role-based access** — `user_role` enum supports `customer`, `admin`, `vendor`. Middleware guards protect admin routes.

4. **Optimistic cart** — TanStack Query invalidates the `cart` cache on every mutation, keeping UI always fresh.

5. **JWT stateless auth** — tokens are 7-day expiry, stored in localStorage, injected via Axios interceptor.
