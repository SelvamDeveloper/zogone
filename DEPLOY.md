# Deploy Zogone

Repo: https://github.com/SelvamDeveloper/zogone

## Client (Vercel)

1. Import `SelvamDeveloper/zogone` in [Vercel](https://vercel.com/new).
2. Framework: Vite (uses root `vercel.json`).
3. Env (optional): `VITE_API_URL` = your API origin, e.g. `https://zogone-api.onrender.com/api`.
4. Deploy.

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
