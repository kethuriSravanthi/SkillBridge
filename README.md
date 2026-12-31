# SkillBridge

A peer-to-peer skill exchange platform where people teach skills they know and learn skills they want to develop — without exchanging money.

> Example: User A knows Python and wants to learn UI/UX Design. User B knows UI/UX Design and wants to learn Python. They discover each other and send an exchange request.

---

## Features

### Planned (built phase by phase)

- [x] **Phase 1 — Project setup:** React + Vite frontend, Express + Mongoose backend, environment configuration, health-check API, verified client ↔ server communication
- [x] **Phase 2 — Authentication:** registration, login, password hashing (bcryptjs), JWT, protected routes, logout
- [x] **Phase 3 — Profiles & skills:** editable profiles, skills offered, skills wanted, experience levels, availability
- [ ] **Phase 4 — Skill discovery:** search, filters, complementary match suggestions, individual profiles
- [ ] **Phase 5 — Exchange requests:** send, accept, reject, track status
- [ ] **Phase 6 — Dashboard:** activity overview, pending requests, accepted exchanges
- [ ] **Phase 7 — Messaging:** conversations and message history between users
- [ ] **Phase 8 — Final integration & testing:** responsive polish, documentation, verification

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
├── .env.example
├── .gitignore
├── LEARNING_GUIDE.md
└── README.md
```

**Request flow:** React component → Axios (`/api/...`) → Vite dev proxy → Express route → middleware → validator → controller → service → Mongoose model → MongoDB → JSON response → React state update.

**Response format:** `{ success: true, message, data }` on success; `{ success: false, message, errors? }` on error.

### API endpoints built so far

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

Protected endpoints require header: `Authorization: Bearer <token>`.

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

Open **two terminals** in VS Code:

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

To test the production frontend build:

```powershell
cd client
npm run build
npm run preview
```

---

## Screenshots

*(Screenshots will be added after the UI is complete in Phase 8.)*

- Phase 1 — Home page and live backend connection card: _coming soon_

---

## Future improvements

- Real-time messaging with Socket.IO (if time permits in Phase 7)
- Profile photos and skill endorsements
- Availability scheduling and session notes
- Advanced matching recommendations
- Deployment (Render / Vercel / MongoDB Atlas)

---

## Learning notes

See [`LEARNING_GUIDE.md`](./LEARNING_GUIDE.md) for a beginner-friendly explanation of every phase, file, concept, command, and problem solved.
