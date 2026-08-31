# Alpha license backend

Express + Postgres API that the extension talks to, plus an owner dashboard at `/admin`.

## Deploy on Railway

1. Push this `backend/` folder to a GitHub repo (or use `railway up` from this folder with the Railway CLI).
2. In Railway: **New Project → Deploy from GitHub repo** (or `railway init` then `railway up`).
3. **Add a Postgres plugin** to the project (New → Database → PostgreSQL). Railway automatically
   sets `DATABASE_URL` on your service — you don't need to copy/paste it.
4. In your service's **Variables** tab, add:
   - `ADMIN_USER` — your login username
   - `ADMIN_PASS` — your login password (pick something strong)
   - `SESSION_SECRET` — any long random string
5. Railway will run `npm install` and `npm start` automatically (reads `package.json`).
6. Once deployed, Railway gives you a public URL like `https://your-app.up.railway.app`.
   - Owner panel: `https://your-app.up.railway.app/admin`
   - Extension talks to: `https://your-app.up.railway.app/api/activate` and `/api/check`

## API

- `POST /api/activate` `{ buyerUuid, extVersion }` → `{ id, status }` — called once by the extension on install.
- `GET /api/check?buyerUuid=...` → `{ id, status }` — polled by the extension to see if you approved/revoked it.
- `POST /admin/login` `{ username, password }` — owner login.
- `GET /admin/buyers` — numbered buyer list + stats (requires login).
- `POST /admin/buyers/:id/approve` / `POST /admin/buyers/:id/revoke` — requires login.

`status` is one of `pending`, `approved`, `revoked`. New buyers start as `pending` until you approve them.

## Local test

```
cd backend
cp .env.example .env   # fill in a local DATABASE_URL (or use Railway's dev DB), ADMIN_USER/PASS
npm install
npm start
```
