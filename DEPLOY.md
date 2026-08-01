# Deploy Zogone

- Repo: https://github.com/SelvamDeveloper/zogone  
- Live storefront: https://zogone.vercel.app  

## Client (Vercel) — live

Already deployed and linked to this GitHub repo. Future pushes to `master` rebuild automatically.

Set project env `VITE_API_URL` to your API URL (e.g. `https://your-api.onrender.com/api`) so the shop talks to the Express backend in production.

## API (Render / Railway)

1. New Web Service from the same repo.
2. Root directory: `server`
3. Build: `npm install`
4. Start: `npm start`
5. Env vars (from `.env.example`):

```
PORT=5000
NODE_ENV=production
CLIENT_URL=https://your-vercel-app.vercel.app
SITE_DOMAIN=https://your-vercel-app.vercel.app
JWT_SECRET=<long-random-secret>
ADMIN_EMAIL=admin@zogone.com
ADMIN_PASSWORD=<strong-password>
```

## Local

```bash
npm run install:all
npm run dev
```

- Storefront: http://localhost:5173  
- Admin: http://localhost:5173/admin/login/  
