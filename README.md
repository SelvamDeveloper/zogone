# Zogone

Premium bleach-art e-commerce — Vite React storefront + Express API (Faceble-style monorepo).

## Quick start

```bash
cd zogone
npm run install:all
copy .env.example .env
npm run dev
```

- Storefront: http://localhost:5173  
- Admin: http://localhost:5173/admin/login/  
- API: http://localhost:5000/api/health  

### Admin login (default)

- Email: `admin@zogone.com`
- Password: `admin123`

Change via `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env` (used on first seed), or Settings → Admin password after login.

## Admin control

JWT-protected `/admin` portal with:

- Dashboard (orders, revenue, catalog counts)
- Products CRUD (name, price, stock, images, variants)
- Categories, Drops/Collections, Journal
- Orders (status, tracking, notes)
- Site settings (promo bar, newsletter, contact)

Data persists in `server/data/store.json` (auto-seeded from catalog on first run).

## Storefront

Home, Shop, Product, Cart, Checkout, Track Order, About, Contact, FAQ, Policies.

Checkout creates an order the admin can fulfill; customers track with order ID + email.
