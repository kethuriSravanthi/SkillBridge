# SkillBridge — Learning Guide

This document grows after every phase. It records what we build, why, how it works, the commands we run, and problems we solve — written for someone learning MERN from scratch.

---

## Phase 1: Project Setup

### Concepts learned

1. **MERN = MongoDB, Express, React, Node.js.**
   - **React** runs in the browser (the *client*): it renders UI and reacts to user actions.
   - **Express + Node.js** run as a process on a machine (the *server*): they expose APIs, apply rules, and talk to the database.
   - **MongoDB** stores data as documents (JSON-like objects) in collections. **Mongoose** is the library that defines schemas/models and sends queries to MongoDB.
2. **API endpoint & HTTP methods:** an endpoint is a URL the server listens on. `GET` reads data, `POST` creates, `PUT`/`PATCH` updates, `DELETE` removes. We built `GET /api/health`.
3. **JSON response format:** every API response uses the same shape so React can handle all endpoints the same way:
   - Success: `{ success: true, message: "...", data: { ... } }`
   - Failure: `{ success: false, message: "..." }`
4. **Environment variables (`.env`):** configuration that differs per machine and must never be committed (secrets, ports, database URLs). Code reads `process.env.MONGODB_URI`. `.env.example` is the committed template; `.env` is git-ignored.
5. **ES Modules (`import` / `export`):** both client and server use the same modern JavaScript syntax. On the server this is enabled by `"type": "module"` in `server/package.json`.
6. **Vite dev proxy:** React runs on port `5175` and Express on `5000`. Vite forwards any request starting with `/api` to `http://localhost:5000`, so React calls `/api/health` and the browser sees no cross-origin (CORS) problem.
7. **`app.js` vs `server.js`:** `app.js` builds and exports the Express app (middleware + routes); `server.js` imports it, connects to MongoDB first, and calls `app.listen(port)`.
8. **Middleware:** functions that run between the incoming HTTP request and the route handler (e.g. `express.json()` parses the body, `cors()` sets browser permissions, error middleware catches failures).
9. **Tailwind CSS v4:** one CSS import (`@import "tailwindcss";`) plus an `@theme` block defines our brand colours (`bg-brand-600`, `text-ink-900`, etc.) — no config JS files needed.
10. **React basics used:** components, props, state (`useState`), side effects (`useEffect`), reusable callback (`useCallback`), nested routes with `<Outlet />`, and conditional rendering for loading/error/success states.

### Files created

**Root**

| File | Purpose |
|---|---|
| `.env.example` | Template for environment variables (copy to `.env`). Documents `PORT`, `CLIENT_URL`, `MONGODB_URI`, and the Phase 2 JWT variables. |
| `.env` | Your local, private configuration. Git-ignored. |
| `.gitignore` | Keeps `node_modules/`, `dist/`, `.env`, and logs out of Git. |
| `README.md` | Project overview, setup instructions, architecture, roadmap. |
| `LEARNING_GUIDE.md` | This learning journal. |

**Backend (`server/src`)**

| File | Purpose |
|---|---|
| `config/env.js` | Finds the root `.env` (using `fileURLToPath` + `path.resolve` because ES Modules have no `__dirname`), loads it with `dotenv`, checks that `MONGODB_URI` exists, and exports `env`. |
| `config/db.js` | `connectDB()` calls `mongoose.connect(env.mongoUri)` and logs success/failure. |
| `routes/healthRoutes.js` | `Router` that maps `GET /` (mounted at `/api/health`) to `getHealth`. |
| `controllers/healthController.js` | Reads `mongoose.connection.readyState` (`1` = connected) and sends the standard JSON success response. |
| `middleware/errorMiddleware.js` | `notFoundHandler` returns a consistent 404 JSON; `errorHandler` (4 parameters, so Express treats it as an error handler) returns consistent 500/errors JSON. |
| `app.js` | Creates Express, adds `cors()` and `express.json()`, mounts `/api/health`, then registers 404 + error middleware last. |
| `server.js` | Calls `await connectDB()` then `app.listen(env.port)`. Exits with code 1 if startup fails. |

**Frontend (`client/src`)**

| File | Purpose |
|---|---|
| `index.html` | Single HTML page containing `<div id="root">`, where React mounts. |
| `vite.config.js` | Registers the React and Tailwind Vite plugins, fixes port `5175` (`strictPort: true`), and proxies `/api` to port `5000`. |
| `styles/index.css` | Imports Tailwind v4, defines `@theme` brand colours and global body defaults. |
| `lib/api.js` | One shared Axios instance with `baseURL: '/api'`, so every component calls `api.get('/health')` etc. |
| `main.jsx` | Mounts `<App />` inside `<BrowserRouter>` and imports global CSS. |
| `app/App.jsx` | Defines `<Routes>`; wraps all pages in `<Layout />`. |
| `components/Layout.jsx` | Shared Navbar + `<Outlet />` + Footer frame. |
| `components/Navbar.jsx`, `Footer.jsx` | Consistent navigation and footer; future links are visibly marked "Soon" rather than broken. |
| `components/HealthStatusCard.jsx` | Reusable card showing loading, error, and success states via props. |
| `pages/HomePage.jsx` | Landing page + calls `GET /api/health` on load to prove full-stack connectivity. |
| `pages/NotFoundPage.jsx` | Friendly 404 page. |

Empty approved feature folders were created with `.gitkeep` so the full architecture is ready for later phases.

### How frontend and backend communicate (verified)

```
Browser loads http://localhost:5175/
  → HomePage useEffect() calls api.get('/health')
  → Axios requests GET http://localhost:5175/api/health
  → Vite proxy forwards to http://localhost:5000/api/health
  → Express route healthRoutes → getHealth controller
  → Mongoose reports connection.readyState === 1
  → JSON { success: true, message, data: { status, database, uptimeSeconds, timestamp } }
  → Axios resolves → HealthStatusCard shows "connected"
```

### Commands executed

```powershell
# From project root (folders created first)
npm install express mongoose dotenv cors                 # in server/
npm install react react-dom react-router-dom axios       # in client/
npm install -D vite @vitejs/plugin-react tailwindcss @tailwindcss/vite  # in client/
npm run dev                                             # in server/ (separate terminal)
npm run dev                                             # in client/ (separate terminal)
npm run build                                           # in client/ (verifies production build)
mongosh --quiet --eval "db.getSiblingDB('skillbridge').runCommand({ ping: 1 })"
```

### Verification results

- `GET http://localhost:5000/api/health` → `success: true`, `database: "connected"`.
- `GET http://localhost:5175/api/health` (through Vite proxy) → identical JSON.
- `GET http://localhost:5000/api/does-not-exist` → `{"success":false,"message":"Route not found: GET /api/does-not-exist"}`.
- `npm run build` in `client/` → built successfully (Tailwind CSS compiled: `dist/assets/index-*.css`).
- `mongosh` ping on `skillbridge` database → `{ ok: 1 }`.

### Problem encountered and solution

**Problem:** Vite printed `Port 5173 is in use, trying another one...` and started on `5174`, while `.env` had `CLIENT_URL=http://localhost:5173` for CORS. Investigation showed an unrelated Vite dev server (`mern-stack-project`) was already listening on `5173`.

**Why it matters:** Vite silently changing ports causes confusing "it works on my machine" bugs and can make CORS fail when the allowed origin no longer matches.

**Solution:** We chose a dedicated port `5175` for SkillBridge, set `strictPort: true` in `client/vite.config.js` (Vite will now fail loudly instead of switching), and updated `CLIENT_URL` in `.env` and `.env.example`. We then restarted both dev servers and re-tested both direct and proxied health endpoints.

**Prevention:** Keep all port references in one place (`.env` + `vite.config.js`), use `strictPort`, and restart the backend whenever `.env` changes because `env.js` reads it once at startup.

### What you should be able to explain now

- Why we have `app.js` and `server.js` separately.
- What `dotenv`, `cors`, `express.json()`, and the Vite proxy each do.
- What `mongoose.connection.readyState === 1` means.
- How a React `useEffect` reaches an Express controller and gets JSON back.
- Why `.env` is never committed to GitHub.
