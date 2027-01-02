# SkillBridge

A peer-to-peer skill exchange platform where people teach skills they know and learn skills they want to develop — without exchanging money.

> Example: User A knows Python and wants to learn UI/UX Design. User B knows UI/UX Design and wants to learn Python. They discover each other and send an exchange request.

---

## Features

- [x] **Phase 1 — Project setup:** React + Vite frontend, Express + Mongoose backend, environment configuration, health-check API, verified client ↔ server communication
- [x] **Phase 2 — Authentication:** registration, login, password hashing (bcryptjs), JWT, protected routes, logout
- [x] **Phase 3 — Profiles & skills:** editable profiles, skills offered, skills wanted, experience levels, availability
- [x] **Phase 4 — Skill discovery:** search, filters, complementary match scoring, individual profiles
- [x] **Phase 5 — Exchange requests:** send, accept, reject, duplicate prevention, status tracking
- [x] **Phase 6 — Dashboard:** stats, pending requests, accepted exchanges, recent activity timeline
- [x] **Phase 7 — Messaging:** conversation list, unread counts, message history, 5-second polling
- [x] **Phase 8 — Final integration & testing:** responsive mobile navigation, full documentation, end-to-end verification

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite, JavaScript (ES6+), HTML5, CSS3, Tailwind CSS v4, React Router DOM, Axios |
| Backend | Node.js, Express.js, JavaScript (ES Modules) |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs *(Phase 2)* |
| Tools | Git & GitHub, VS Code |

---

## Architecture

```
skillbridge/
│
├── client/
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── app/              # App shell and routing
│       ├── components/       # Reusable UI (Navbar, Footer, Layout, cards)
│       ├── features/
│       │   ├── auth/
│       │   ├── dashboard/
│       │   ├── skills/
│       │   ├── exchanges/
│       │   ├── messages/
│       │   └── profile/
│       ├── pages/            # Full-page screens
│       ├── lib/              # Shared utilities and Axios API client
│       └── styles/           # Global CSS and Tailwind theme
│
├── server/
│   └── src/
│       ├── config/           # Environment variables and MongoDB connection
│       ├── middleware/       # Auth, error handling
│       ├── models/           # Mongoose schemas
│       ├── routes/           # API endpoints
│       ├── controllers/      # Request/response handling
│       ├── services/         # Reusable business logic
│       ├── validators/       # Input validation
│       ├── utils/            # Helper functions
│       ├── app.js            # Express app configuration
│       └── server.js         # Starts DB connection and HTTP server
│
├── docs/
│   ├── DEMO_WALKTHROUGH.md  # Step-by-step visual tour
│   └── screenshots/         # Real desktop + mobile UI captures
├── Dockerfile               # Multi-stage production image
├── docker-compose.yml       # App + MongoDB local production stack
├── render.yaml              # Render Blueprint + health check
├── DEPLOYMENT.md            # Docker, Render, Vercel guides
├── .env.example
├── .gitignore
└── README.md
```

**Request flow:** React component → Axios (`/api/...`) → Vite dev proxy → Express route → middleware → validator → controller → service → Mongoose model → MongoDB → JSON response → React state update.

**Response format:** `{ success: true, message, data }` on success; `{ success: false, message, errors? }` on error.

### API endpoints

| Method | Endpoint | Protected | Description |
|---|---|---|---|
| `GET` | `/api/health` | No | API and MongoDB status |
| `POST` | `/api/auth/register` | No | Create account, returns `{ user, token }` |
| `POST` | `/api/auth/login` | No | Verify credentials, returns `{ user, token }` |
| `GET` | `/api/auth/me` | Yes | Returns the logged-in user |
| `POST` | `/api/auth/logout` | No | Consistent logout response (client deletes token) |
| `GET` | `/api/profile/me` | Yes | Own full profile |
| `PUT` | `/api/profile/me` | Yes | Update headline, bio, location, availability, offered/wanted skills |
| `GET` | `/api/profile/:id` | Yes | Another member's public profile (email hidden) |
| `GET` | `/api/discovery` | Yes | Search/filter members with complementary match scores |
| `POST` | `/api/exchanges` | Yes | Send an exchange request (`receiver`, `skillOffered`, `skillWanted`, `message`) |
| `GET` | `/api/exchanges/sent` | Yes | Requests you sent |
| `GET` | `/api/exchanges/received` | Yes | Requests sent to you |
| `PATCH` | `/api/exchanges/:id/respond` | Yes | Receiver accepts or rejects (`{ action: 'accept' \| 'reject' }`) |
| `GET` | `/api/dashboard` | Yes | Stats, pending/accepted exchanges, recent activity |
| `GET` | `/api/messages/conversations` | Yes | Conversation list with last message and unread count |
| `GET` | `/api/messages/:partnerId` | Yes | Message history with a partner (marks incoming as read) |
| `POST` | `/api/messages` | Yes | Send a message (`receiver`, `body`) |

Protected endpoints require header: `Authorization: Bearer <token>`.

Discovery query parameters: `search`, `skill`, `level`, `availability`, `complementary=true`, `limit` (1–50).

Each skill is stored as `{ name, level }` where level is `Beginner | Intermediate | Advanced | Expert`. Availability is `Weekdays | Weekends | Evenings | Flexible`.

---

## Installation

Prerequisites: **Node.js** (v20+), **npm**, **MongoDB** running locally (or a MongoDB Atlas URI), and **VS Code**.

```powershell
# 1. Clone / open the project folder
cd skillbridge

# 2. Install backend dependencies
cd server
npm install
cd ..

# 3. Install frontend dependencies
cd client
npm install
cd ..

# 4. Create your local environment file
Copy-Item .env.example .env
# Then edit .env if your MongoDB URI or ports differ.
```

### Environment configuration (`.env` in project root)

| Variable | Meaning | Default / example |
|---|---|---|
| `PORT` | Port the Express API listens on | `5000` |
| `NODE_ENV` | Runtime environment | `development` |
| `CLIENT_URL` | Allowed frontend origin for CORS | `http://localhost:5175` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/skillbridge` |
| `JWT_SECRET` | Secret used to sign JWTs *(Phase 2)* | long random string |
| `JWT_EXPIRES_IN` | Token lifetime *(Phase 2)* | `7d` |

Never commit `.env` — it is listed in `.gitignore`.

---

## Running the application

**One-command option (Windows PowerShell):** from the project root, run:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-dev.ps1
```

This runs **everything at once**: installs server + client packages, builds the frontend, checks/starts MongoDB, the backend, and the frontend, waits until both servers answer, runs the full `npm run test:smoke` suite, and opens **http://localhost:5175** in your browser. It is safe to run more than once.

**Manual option:** open **two terminals** in VS Code:

```powershell
# Terminal 1 — backend (Express + MongoDB)
cd server
npm run dev
```

```powershell
# Terminal 2 — frontend (React + Vite)
cd client
npm run dev
```

Then open:

- Frontend: **http://localhost:5175**
- Backend health check: **http://localhost:5000/api/health**

To populate ready-to-use demo profiles, a pending exchange request, and a sample chat:

```powershell
cd server
npm run seed
```

| Demo account | Password | Offers / wants |
|---|---|---|
| `demo_alice@example.com` | `demo1234` | Python, SQL → UI/UX Design |
| `demo_bob@example.com` | `demo1234` | UI/UX Design, Figma → Python |
| `demo_carol@example.com` | `demo1234` | React, CSS → Python, SQL |
| `demo_dave@example.com` | `demo1234` | Data Analysis, Excel → React |

Sign in as **Bob** to see a pending request and an unread message; sign in as **Alice** to see a complementary match and your sent request. `npm run seed` is idempotent — it replaces only `demo_*` accounts and never touches your own accounts.

To test the production frontend build:

```powershell
cd client
npm run build
npm run preview
```

To run the repeatable end-to-end API smoke test (with the backend + Vite proxy running):

```powershell
cd server
npm run test:smoke
```

It registers two temporary accounts and runs **64 phase-by-phase assertions across Phases 1–8** (health, auth, profiles, discovery, exchange requests, dashboard, messaging, integration), checks authorisation and privacy, and deletes its own test data afterwards. Set `SMOKE_API_URL=http://localhost:5000/api` to call the backend directly instead of the Vite proxy.

For the in-repo automated test suite (validator unit tests, API integration tests and error-handling tests), run:

```powershell
npm test --prefix server
```

**19 tests pass, 0 fail.** The suite uses Node.js's built-in `node:test` framework and verifies backend validation, API behaviour and error handling.

---

## Visual demo walkthrough

See [`docs/DEMO_WALKTHROUGH.md`](./docs/DEMO_WALKTHROUGH.md) for real screenshots of home, login, dashboard, explore, requests, messages, profile, and the mobile layout, plus a step-by-step tour using the seeded demo accounts. The home page's **Create profile → Discover matches → Request a swap → Message & learn** steps are clickable links (guests are sent to login and returned to the chosen step).

---

## 🌐 Live Demo

**Live Application:** https://skillbridge-bdai.onrender.com

### Demo Credentials

All accounts use the password: `demo1234`

| User | Email | Password |
|---|---|---|
| Alice | demo_alice@example.com | demo1234 |
| Bob | demo_bob@example.com | demo1234 |
| Carol | demo_carol@example.com | demo1234 |
| Dave | demo_dave@example.com | demo1234 |

**Deployment:** Render  
**Database:** MongoDB Atlas

---

## Deployment

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for the production setup: `Dockerfile`, `docker-compose.yml`, `render.yaml` (Render + MongoDB Atlas), and optional Vercel + Render split hosting. In `NODE_ENV=production`, Express serves `client/dist` and `/api` from one origin; for split hosting set `VITE_API_BASE_URL` on the frontend.

---

## How to use the app

1. Register an account and sign in.
2. Open **Profile → Edit profile**: add your headline, availability, skills you offer, and skills you want to learn.
3. Open **Explore**: search by name or skill, filter by level/availability, or tick *complementary matches*.
4. Click **Request exchange** on a member, pick the skills and add an optional note.
5. The other member sees the request under **Requests** and can **Accept** or **Reject** it.
6. **Dashboard** summarises your skills, pending requests, accepted exchanges, and recent activity.
7. Use **Messages** (or the *Message* button on a member's profile) to coordinate your sessions — new messages load automatically every 5 seconds.

---

## AI-Assisted Development Experience

AI development tools were used during the development of SkillBridge for implementation assistance, code understanding, debugging and code improvements.

### Tools used

- **OpenCode AI:** Used extensively during the initial development of the application and implementation of its core features.
- **Code0:** Used for project architecture review, targeted backend improvements and testing assistance.

### Code0 activities

1. **Architecture review:** Reviewed the existing MERN application structure and identified potential issues in backend validation, API behaviour and frontend workflows.
2. **Request validation:** Improved handling of null, primitive and array request bodies across backend validators.
3. **Error handling:** Improved middleware handling of malformed JSON requests to return a structured HTTP 400 response.
4. **Profile validation:** Improved profile update validation to reject invalid request body types and protect existing profile information.
5. **Testing and verification:** Reviewed the generated changes, resolved an issue during branch integration and independently ran the backend test suite.

### Independent verification

Code changes were reviewed before integration. Improvements were committed through Git branches and merged using a GitHub pull request.

The final backend test suite passed all 19 tests.

AI tools assisted development, but generated changes were reviewed and verified rather than accepted blindly.

---

## Future improvements

- Real-time messaging with Socket.IO instead of polling
- Profile photos and skill endorsements
- Availability scheduling and session notes
- Advanced matching recommendations
- Real-time notifications for incoming requests and messages

---

