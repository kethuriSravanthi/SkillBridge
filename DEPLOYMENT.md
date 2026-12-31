# Deploying SkillBridge

The app is built so **one Express process serves both the built React frontend
and the `/api` endpoints** when `NODE_ENV=production`. That means a single web
service + one MongoDB database is enough — no separate static host, no CORS
troubleshooting.

```
Browser ──► Express (client/dist + /api) ──► MongoDB
```

In development (`NODE_ENV !== 'production'`), Vite serves the client on 5175 and
proxies `/api` to Express on 5000, so nothing changes for local development.

---

## 1. Required environment variables

| Variable | Example | Notes |
|---|---|---|
| `NODE_ENV` | `production` | Enables static frontend serving + SPA fallback |
| `PORT` | `5000` | Host/platform-provided port works too |
| `MONGODB_URI` | `mongodb+srv://user:pass@cluster.mongodb.net/skillbridge` | Local MongoDB or MongoDB Atlas |
| `JWT_SECRET` | 48+ random bytes | Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `CLIENT_URL` | `https://your-app.onrender.com` | Allowed origin for CORS (same-origin needs none, but set it anyway) |

Never commit `.env`. Render can generate `JWT_SECRET` for you; `MONGODB_URI`
contains credentials, so supply it through the platform's secret settings.

---

## 2. Option A — Docker Compose (local production-like run)

Prerequisites: Docker Desktop, plus `JWT_SECRET` set in the root `.env`
(`Copy-Item .env.example .env`, then replace the placeholder secret).

```powershell
docker compose up --build
```

- App: **http://localhost:5000**
- Health: **http://localhost:5000/api/health**
- MongoDB data persists in the `skillbridge-mongo` volume
- Stop: `docker compose down`

The `Dockerfile` is a two-stage build: `node:22-alpine` builds `client/dist`
with Vite, then the runtime image installs only server production dependencies
and copies `client/dist` next to `server/`.

---

## 3. Option B — Render + MongoDB Atlas (single web service)

1. Create a free **MongoDB Atlas** cluster → Database Access (user + password) →
   Network Access (`0.0.0.0/0` for Render's dynamic IPs) → copy the
   `mongodb+srv://...` connection string.
2. Push this repo to GitHub and connect it in Render using **`render.yaml`**
   (Blueprint) or create a **Web Service** manually:
   - **Build command:** `cd client && npm ci && npm run build && cd ../server && npm ci`
   - **Start command:** `cd server && npm start`
   - **Health check path:** `/api/health`
   - **Environment:** `NODE_ENV=production`, `MONGODB_URI=<Atlas URI>`,
     `JWT_SECRET=<random>`, `JWT_EXPIRES_IN=7d`, `CLIENT_URL=https://<your-service>.onrender.com`
3. Deploy and open `https://<your-service>.onrender.com`.
4. Verify `https://<your-service>.onrender.com/api/health` returns
   `{"success":true,...,"database":"connected"}`.

> Render's free web service spins down when idle; the first request after
> inactivity may take ~30 seconds.

---

## 4. Option C — Split deployment (Vercel frontend + Render backend)

If you prefer to host the React app separately:

1. Deploy `client/` to Vercel (framework preset **Vite**, build `npm run build`,
   output `dist`). Set build env var
   `VITE_API_BASE_URL=https://<your-backend>.onrender.com/api`.
2. Deploy `server/` to Render with `NODE_ENV=production`, `MONGODB_URI`,
   `JWT_SECRET`, and `CLIENT_URL=https://<your-vercel-app>.vercel.app`.
3. `client/src/lib/api.js` reads `import.meta.env.VITE_API_BASE_URL || '/api'`,
   so the frontend calls the Render backend directly and CORS allows the Vercel
   origin.

---

## 5. Production verification checklist

```powershell
# After any deployment, replace the host with your deployed URL
curl.exe https://<your-host>/api/health
curl.exe https://<your-host>/              # should return index.html (200)
curl.exe https://<your-host>/explore       # SPA fallback should return index.html (200)
```

- [ ] `/api/health` reports `"database": "connected"`
- [ ] Register / login works and returns a JWT
- [ ] Protected routes work without CORS errors in DevTools
- [ ] Refreshing `/messages`, `/explore`, etc. works (SPA fallback)
- [ ] `JWT_SECRET` is long and random; `.env` is not in Git
- [ ] MongoDB Atlas network access allows the host's outbound IPs

---

## 6. Useful commands

| Command | Purpose |
|---|---|
| `cd client; npm run build` | Build static frontend into `client/dist` |
| `cd server; npm start` | Run production server (serves `client/dist` when `NODE_ENV=production`) |
| `cd server; npm test` | Unit + integration test suite (14 tests) |
| `cd server; npm run test:smoke` | 64-assertion end-to-end API check |
| `cd server; npm run seed` | Optional demo accounts + request + chat |
| `docker compose up --build` | Local production-like deployment |
