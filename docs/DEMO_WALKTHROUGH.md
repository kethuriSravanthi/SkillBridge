# SkillBridge — Visual demo walkthrough

Every screenshot below was captured from the running app with seeded demo data
(`cd server; npm run seed`) in headless Chrome at **1440×900** desktop and
**390×844** mobile viewports.

## Demo accounts (password `demo1234`)

| Account | Role in the walkthrough |
|---|---|
| `demo_bob@example.com` | Product designer — has a pending request from Alice and 1 unread message |
| `demo_alice@example.com` | Python developer — has a complementary match with Bob and a sent request |
| `demo_carol@example.com`, `demo_dave@example.com` | Extra members so Explore, filters, and search show realistic results |

---

## 0. Home — clickable 4-step journey

![Home page](./screenshots/00-home-desktop.png)

The four steps on the home page — **Create profile**, **Discover matches**, **Request a swap**, and **Message & learn** — are links to `/profile`, `/explore`, `/requests`, and `/messages`. If you are not signed in yet, clicking one takes you to `/login` and returns you to that exact step after signing in.

## 1. Log in

![Login page](./screenshots/06-login-desktop.png)

Enter `demo_bob@example.com` / `demo1234` on **/login**. The JWT is stored in
`localStorage` under `skillbridge_token` and the Axios request interceptor
attaches it to every protected call. Logged-in users are redirected away from
`/login` to `/dashboard` by `GuestRoute`.

## 2. Dashboard — your workspace

![Dashboard desktop](./screenshots/01-dashboard-desktop.png)

**/dashboard** shows your stats (skills offered, skills wanted, pending received,
accepted exchanges), a quick profile summary, and a recent activity timeline.
Bob starts with **2 skills offered, 1 wanted, and 1 pending received request**.

## 3. Explore — find complementary partners

![Explore desktop](./screenshots/02-explore-desktop.png)

**/explore** lists other members with their offered/wanted skills and a match
score. Use the search box, skill filter, experience level, availability, or the
*complementary matches only* toggle. Clicking **Request exchange** opens the
request form for a specific member; clicking a card opens their public profile
(email is never exposed).

## 4. Requests — accept or reject

![Requests desktop](./screenshots/03-requests-desktop.png)

**/requests** has **Received** and **Sent** tabs. As Bob you can see Alice's
pending request (`Python` ↔ `UI/UX Design`) and accept or reject it. Only the
**receiver** can respond — the API returns `403` if the sender tries. Duplicate
pending requests are rejected with `409`.

## 5. Messages — coordinate your swap

![Messages desktop](./screenshots/04-messages-desktop.png)

**/messages** groups messages by partner, shows the last message and unread
count, and refreshes automatically every 5 seconds. Opening a conversation marks
incoming messages as read. Bob starts with **1 unread message** from Alice.

## 6. Profile — manage your skills

![Profile desktop](./screenshots/05-profile-desktop.png)

**/profile** shows your headline, location, availability, bio, and both skill
lists. Click **Manage →** in *Skills I offer* or *Skills I want to learn* to jump
straight into that skill list (the first input is focused automatically), or use
**Edit profile** in the header to update everything. Validation enforces:
headline ≤ 100 chars, bio ≤ 500 chars, levels from
`Beginner | Intermediate | Advanced | Expert`, availability from
`Weekdays | Weekends | Evenings | Flexible`, no duplicate skill names
(case-insensitive), and at most 10 skills per list.

## 7. Mobile responsive view

![Dashboard mobile](./screenshots/07-dashboard-mobile.png)

At **390×844**, the desktop links collapse into a hamburger menu driven by the
same `appLinks` config in `client/src/components/Navbar.jsx`, and cards stack in
a single column using Tailwind responsive utilities.

---

## Full end-to-end flow to try yourself

1. Sign in as **Alice** (`demo_alice@example.com`) → **Explore** → see Bob as a complementary match (score 12).
2. Sign out, sign in as **Bob** → **Requests** → accept Alice's pending request.
3. **Dashboard** → *Pending received* drops to 0 and *Accepted exchanges* rises to 1; the activity timeline records the acceptance.
4. **Messages** → open Alice's thread, reply, then sign back in as Alice to see the reply appear (polling every 5 seconds).

To reset demo data at any time: `cd server; npm run seed`. This only replaces
`demo_*` accounts and leaves your own accounts untouched.
