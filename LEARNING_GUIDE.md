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

---

## Phase 2: Authentication

### Concepts learned

1. **Password hashing (bcryptjs):** `bcrypt.hash(password, 10)` creates a salted one-way hash (the `$2b$10$...` prefix proves bcrypt with 10 salt rounds). Login uses `bcrypt.compare(plainPassword, hash)`. Plaintext passwords are **never** stored or sent back.
2. **Mongoose schema & model:** `userSchema` defines fields, types, `required`, `trim`, `lowercase`, `unique`, `minlength`, and a regex `match`. `mongoose.model('User', userSchema)` maps to the `users` collection. Documents get `createdAt`/`updatedAt` from `{ timestamps: true }`.
3. **Mongoose hooks & methods:** `pre('save')` hashes the password automatically before saving; `comparePassword()` is a custom instance method on every user document.
4. **`select: false` + `toJSON`:** `password` is excluded from normal queries, and the `toJSON` transform removes `password`, `_id`, `__v` while adding `id` — so a password hash can never accidentally leak in an API response.
5. **JWT:** `jwt.sign({ id }, JWT_SECRET, { expiresIn })` creates `header.payload.signature`. It is **signed, not encrypted** — never put sensitive data in it. The client sends it as `Authorization: Bearer <token>`. `jwt.verify()` checks the signature and expiration.
6. **Stateless authentication:** no session table on the server. The token itself proves identity until it expires. Logout therefore removes the token on the client (`localStorage`); the `/api/auth/logout` endpoint exists for a consistent API and future token revocation.
7. **Backend vs frontend guards:** `protect` middleware is the real security gate (returns 401 before the controller runs). `ProtectedRoute` in React only controls what the user sees and redirects to `/login` while remembering the intended destination via `location.state`.
8. **Authentication vs Authorization:** `protect` answers "who are you?"; later phases will add authorization ("can you edit this profile?").
9. **React Context:** `AuthProvider` holds `user`, `loading`, `isAuthenticated`, `register`, `login`, `logout` so Navbar, pages, and route guards share one auth state without prop drilling.
10. **Axios request interceptor:** automatically attaches `Authorization: Bearer <token>` to every API request if a token exists in `localStorage`.

### Files created / modified

**Backend**

| File | Purpose |
|---|---|
| `config/env.js` | Now loads and validates `JWT_SECRET` and `JWT_EXPIRES_IN` too (fails loudly if the placeholder secret is still in `.env`). |
| `utils/appError.js` | Custom error class carrying `statusCode` (400/401/404/409). |
| `utils/jwt.js` | `generateToken(user)` and `verifyToken(token)` using `JWT_SECRET`. |
| `models/userModel.js` | User schema, bcrypt `pre('save')` hook, `comparePassword`, safe `toJSON`. |
| `validators/authValidator.js` | `validateRegister` / `validateLogin` return `{ field, message }` arrays. |
| `services/authService.js` | `registerUser` (duplicate check + create + token), `loginUser` (verify hash + token). |
| `middleware/authMiddleware.js` | `protect`: extracts `Bearer` token, verifies it, loads user, sets `req.user`, or throws 401. |
| `controllers/authController.js` | `register` (201), `login` (200), `getMe` (200), `logout` (200). |
| `routes/authRoutes.js` | `POST /register`, `POST /login`, `GET /me` (protected), `POST /logout`. |
| `app.js` | Mounted `authRoutes` at `/api/auth`. |
| `middleware/errorMiddleware.js` | Now maps `AppError.statusCode`, Mongoose `ValidationError` → 400, duplicate key `11000` → 409, everything else → 500. |

**Frontend**

| File | Purpose |
|---|---|
| `lib/storage.js` | Single `skillbridge_token` key with `getToken` / `setToken` / `clearToken`. |
| `lib/api.js` | Added request interceptor attaching the Bearer token. |
| `components/Spinner.jsx`, `Alert.jsx`, `FormField.jsx` | Reusable loading, message, and labelled-input UI. |
| `features/auth/authApi.js` | Feature-specific API calls (`/auth/register`, `/auth/login`, `/auth/me`, `/auth/logout`). |
| `features/auth/AuthContext.jsx` | Session state + `restoreSession()` on mount + `register`/`login`/`logout`. |
| `features/auth/ProtectedRoute.jsx`, `GuestRoute.jsx` | Route guards (private pages vs guest-only pages). |
| `features/auth/authErrors.js` | Shared helper turning API error responses into form field errors. |
| `features/auth/components/AuthCard.jsx` | Shared card layout for Login/Register. |
| `pages/LoginPage.jsx`, `RegisterPage.jsx` | Forms with client + server validation, loading state, error alerts. |
| `pages/DashboardPage.jsx` | Minimal protected page showing the signed-in user and Logout (expanded in Phase 6). |
| `app/App.jsx`, `components/Navbar.jsx`, `pages/HomePage.jsx` | Wired `AuthProvider`, routes, auth-aware navigation and CTA. |

### Data flow: registration

```
RegisterPage → useAuth().register({ name, email, password })
  → POST /api/auth/register (via authApi + Axios)
  → Express: /api/auth → authController.register
  → validateRegister() → authService.registerUser()
  → User.findOne() (email check) → User.create()
  → userModel pre('save') hashes password with bcryptjs
  → generateToken(user) signs JWT with JWT_SECRET
  → 201 { success: true, message, data: { user, token } }
  → AuthContext saves token in localStorage + user in state
  → navigate('/dashboard')
```

On page refresh: `AuthProvider` sees a saved token → `GET /api/auth/me` → `protect` verifies JWT and loads user → `user` restored (or token cleared if invalid).

### Commands executed

```powershell
# Generate a real local secret (never hardcoded in source) and add to .env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# Install auth packages in server/
npm install bcryptjs jsonwebtoken

# Commit Phase 1 checkpoint
git add . ; git commit -m "Phase 1: Project setup, environment config, and health check API"
```

### Verification results (through Vite proxy `http://localhost:5175/api`)

| Test | Result |
|---|---|
| Register valid user | `201`, token returned, **no password field** in response |
| Register duplicate email | `409`, `"An account with this email already exists"` |
| Register invalid input | `400`, 3 field errors (`name`, `email`, `password`) |
| Login wrong password | `401`, `"Invalid email or password"` |
| Login correct password | `200`, token returned |
| `GET /auth/me` without token | `401`, `"You are not logged in..."` |
| `GET /auth/me` with valid token | `200`, correct user returned |
| `GET /auth/me` with invalid token | `401`, `"Invalid or expired token..."` |
| `POST /auth/logout` | `200`, `"Logged out successfully"` |
| MongoDB document check | Password stored as `$2b$10$...` bcrypt hash |
| `npm run build` (client) | Successful (102 modules transformed) |

Test accounts created during verification were deleted from MongoDB afterwards.

### Problem encountered and solution

**Error:** `TypeError: next is not a function` at `userModel.js:40` during registration (HTTP 500), followed briefly by `502` responses from Vite's proxy.

**Cause:** Mongoose 9 runs `async` `pre('save')` hooks as **promises**, not callbacks — so it calls the hook with **no `next` argument**. Calling `next()` throws. (Many older tutorials use `next()` with non-async callback hooks.) The `502`s happened because `node --watch` restarted Express when files changed, so the proxy temporarily had no target.

**Correction:** Changed the hook to `async function () { if (!this.isModified('password')) return; this.password = await bcrypt.hash(this.password, 10); }`.

**Prevention:** With `async` Mongoose middleware, return/throw instead of calling `next()`. When a request fails with 500, always read the backend terminal log — the JSON response intentionally hides internal details from clients.

### What you should be able to explain now

- Why passwords are hashed with bcrypt and what the `$2b$10$` prefix means.
- What a JWT contains, how it is signed, and why it is not encrypted.
- What `Authorization: Bearer <token>` is and how the Axios interceptor adds it.
- How `protect` middleware stops unauthenticated requests before the controller.
- Why frontend route guards are convenience while backend middleware is real security.
- How React Context shares the logged-in user across the app.

---

## Phase 3: User Profiles & Skills

### Design decision: how to store skills

Two options were considered:
1. **Separate `Skill` collection + references** — flexible, but requires lookups and more code.
2. **Embedded skill arrays on the User document (chosen)** — each user has `skillsOffered: [{ name, level }]` and `skillsWanted: [{ name, level }]`. One document read returns the entire profile, and Phase 4 can filter with queries like `{ 'skillsOffered.name': 'Python' }`.

Each skill uses a Mongoose **sub-schema** with `{ _id: false }` so each entry is validated without generating extra MongoDB IDs.

- In `skillsOffered`, `level` = how confident you are **teaching** it.
- In `skillsWanted`, `level` = the level you want to **reach**.
- Both use `Beginner | Intermediate | Advanced | Expert`; availability uses `Weekdays | Weekends | Evenings | Flexible`.

### Concepts learned

1. **Mongoose sub-schemas & embedded documents:** nested `skillSchema` validates every array element; `_id: false` keeps documents tidy.
2. **Schema evolution:** existing users created in Phase 2 automatically get new profile fields with defaults (`''`, `[]`, `'Flexible'`) because MongoDB is schemaless — no migration script needed.
3. **Full update vs partial update:** `PUT /api/profile/me` replaces the whole profile (the form always sends all fields). `findByIdAndUpdate` with `returnDocument: 'after'` returns the updated document and `runValidators: true` enforces schema rules.
4. **Data exposure / privacy:** `toPublicProfile()` returns only safe public fields — **never email or password**. Even authenticated members cannot see each other's email.
5. **Route ordering:** `/me` must be registered before `/:id`, otherwise Express would interpret `"me"` as a user ID. `router.use(protect)` applies authentication to every route in the router.
6. **Defensive validation:** `mongoose.isValidObjectId(id)` prevents a malformed ID from throwing a 500 CastError; instead we return a clear 400.
7. **Client + server validation:** blank skill rows are ignored on the client, duplicates and levels are checked on both sides; the backend never trusts the browser.
8. **Controlled components & array state updates:** React form manages two skill arrays with `map` (edit), `filter` (remove), and spread (add) — immutable updates so React re-renders correctly.
9. **Loading / empty / error / success states:** profile pages show spinners, explicit empty states ("No skills added yet"), error alerts, and a success notification after save.

### Files created / modified

**Backend**

| File | Purpose |
|---|---|
| `models/userModel.js` | Added `EXPERIENCE_LEVELS`, `AVAILABILITY_OPTIONS`, `skillSchema`, profile fields (`headline`, `bio`, `location`, `availability`, `skillsOffered`, `skillsWanted`) and `toPublicProfile()`. |
| `validators/profileValidator.js` | Validates text lengths, availability enum, max 10 skills per list, valid levels, and case-insensitive duplicate skill names. |
| `services/profileService.js` | `getOwnProfile`, `updateProfile` (`returnDocument: 'after'`, `runValidators: true`), `getPublicProfile` (ObjectId check + public view). |
| `controllers/profileController.js` | `getMyProfile`, `updateMyProfile`, `getUserProfile` with standard JSON responses. |
| `routes/profileRoutes.js` | `router.use(protect)`, `GET /me`, `PUT /me`, `GET /:id` (in that order). |
| `app.js` | Mounted `profileRoutes` at `/api/profile`. |

**Frontend**

| File | Purpose |
|---|---|
| `features/profile/constants.js` | Shared option lists + `createEmptySkill()` for new rows. |
| `features/profile/profileApi.js` | `fetchMyProfile`, `updateMyProfile`, `fetchUserProfile`. |
| `components/SkillBadge.jsx` | Reusable skill pill showing name + level, with "offered" vs "wanted" colour tones. |
| `components/TextAreaField.jsx`, `SelectField.jsx` | Reusable form controls matching `FormField` styling. |
| `features/profile/components/ProfileView.jsx` | Read-only profile display with bio, availability, two skill columns, and empty states. |
| `features/profile/components/ProfileForm.jsx` | Editable profile with dynamic add/remove skill rows, client validation, and server error mapping. |
| `pages/ProfilePage.jsx` | `/profile` — loads own profile, toggles View/Edit, shows save confirmation. |
| `pages/UserProfilePage.jsx` | `/users/:id` — displays another member's public profile. |
| `app/App.jsx`, `components/Navbar.jsx`, `pages/DashboardPage.jsx` | Registered protected routes, added Profile nav link, added profile summary card to dashboard. |

### API endpoints added

| Method | Endpoint | Protected | Returns |
|---|---|---|---|
| `GET` | `/api/profile/me` | Yes | Full own profile (includes email) |
| `PUT` | `/api/profile/me` | Yes | Updated full profile |
| `GET` | `/api/profile/:id` | Yes | Safe public profile (no email/password) |

### Commands executed

```powershell
node 'C:\Users\kethu\AppData\Local\Temp\opencode\phase3-test.mjs'  # 8 end-to-end API checks
npm run build                                                   # in client/
mongosh --quiet skillbridge --eval "..."                         # inspect stored document + clean test users
```

### Verification results (through Vite proxy)

| Test | Result |
|---|---|
| `GET /profile/me` without token | `401` |
| Invalid profile (long headline, bad availability, duplicate skill, bad level) | `400` with 4 field errors |
| Valid profile update | `200`, 2 offered + 1 wanted skill stored |
| `GET /profile/me` after update | `200`, all fields persisted |
| `GET /profile/:id` as another user | `200`, **emailExposed: false, passwordExposed: false** |
| Invalid ObjectId / non-existent ObjectId | `400` / `404` |
| More than 10 skills | `400`, clear message |
| MongoDB document check | Skills stored as embedded objects with `name` + `level` |
| `npm run build` | Successful (111 modules transformed) |

Test accounts were removed from MongoDB after verification.

### Problem encountered and solution

**Warning:** `(node) [MONGOOSE] Warning: mongoose: the 'new' option for findOneAndUpdate() ... is deprecated. Use returnDocument: 'after' instead.`

**Cause:** Mongoose 9 aligns with the MongoDB driver's newer `returnDocument` option; the old `new: true` still works but is deprecated.

**Correction:** Replaced `new: true` with `returnDocument: 'after'` in `profileService.js`, restarted the server, and re-ran all 8 tests — warning gone.

**Prevention:** Read backend terminal warnings, not just errors; fix deprecations while the code is fresh.

### What you should be able to explain now

- Why skills are embedded in the User document instead of a separate collection.
- What a Mongoose sub-schema is and why `_id: false` was used.
- Why `/me` must be registered before `/:id`.
- How `toPublicProfile()` protects private fields when viewing another member.
- What `returnDocument: 'after'` and `runValidators: true` do in `findByIdAndUpdate`.
- How React updates an array inside form state immutably (add/edit/remove skill rows).
