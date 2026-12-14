# Mini HRMS — Employee, Attendance & Leave Management

A full-stack **MERN** Human Resource Management System built for the Atbix Infotech Pvt. Ltd. technical assignment.
Admins manage employees, mark attendance and review leave; employees track their attendance, apply for leave and ask an
**AI HR assistant** (Google Gemini) about their own data. Every number on screen comes from MongoDB — nothing is hard-coded.

**Live demo:** <https://mini-hrms-two.vercel.app> · **API:** <https://mini-hrms-eiii.onrender.com/api/health>
(free Render instance — the first request after idle can take ~30–50 s). Demo logins are listed in §5.

> Built with AI-assisted development (Claude Code) under my direction. The team plan (3 developers, responsibilities,
> tracking, timeline) is in `PROJECT_MANAGEMENT.md`; verified test runs are in `TEST_RESULTS.md`.

---

## 1. Features

| Area | Admin | Employee |
|---|---|---|
| **Auth** | Secure login/logout, session restore on refresh, role-based redirect | same |
| **Dashboard** | Total/active employees · today's present / absent / **not-marked** · pending leaves · 7-day attendance chart · department breakdown · recent leaves with quick **Review** | Profile · today's status · present/absent totals · pending/approved leaves · recent attendance & leaves · **Apply for leave** |
| **Employees** | Add (creates a linked login account), edit, search, filter, paginate, activate/deactivate, archive/restore (soft delete) | — |
| **Attendance** | Daily roster (one click Present/Absent, check-in/out times), update records, filter history by employee/date range/status | Today's status + full history with filters |
| **Leave** | Filter by status/type/employee, approve/reject once with remarks | Apply (type, dates, reason), track status & remarks |
| **AI assistant** | Aggregate statistics + how-to answers | Own leave/attendance + how-to answers |

Integrity rules enforced by the backend: unique emails & employee IDs, **one attendance record per employee per day**
(DB compound unique index), no future attendance, no attendance before joining date, unmarked ≠ absent, leave end ≥ start,
no leave starting in the past, **no overlapping PENDING/APPROVED leave**, a leave can be reviewed **only once**
(atomic conditional update), archived employees keep their history.

## 2. Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite 7 (JavaScript), React Router 7, Tailwind CSS 4, Recharts, lucide-react, react-hot-toast |
| State | **Redux Toolkit** (auth slice) + **RTK Query** (all server data, caching, tag invalidation) |
| Backend | Node.js 22 + Express 4, Zod validation, Helmet, CORS, express-rate-limit, cookie-parser |
| Database | MongoDB 7 + Mongoose 8 |
| Auth | JWT in an **HTTP-only cookie** + per-session **CSRF token**, bcrypt (bcryptjs, cost 12) |
| AI | Google Gemini via `@google/genai` (server-side only) with labelled FAQ fallback |
| Testing | Vitest + Supertest against an isolated `mini_hrms_test` database |
| Deployment | Vercel (client) · Render (server) · MongoDB Atlas (database) |

> `bcryptjs` is the pure-JavaScript implementation of the same bcrypt algorithm — chosen to avoid native build
> problems on Windows/Render. Hashes are interchangeable with the native `bcrypt` package.

## 3. Architecture

```
React page ──► RTK Query hook ──► fetch (cookie + X-CSRF-Token)
                                        │
Express:  Route ─► authenticate ─► verifyCsrf ─► authorize(role) ─► validate(Zod DTO)
                ─► Controller ─► Service (business rules) ─► Repository ─► Mongoose Model ─► MongoDB
                ◄─ { success, data, message }  ◄─ centralized errorHandler (400/401/403/404/409/500)
```

* **Routes** wire URL + middleware. **Controllers** only translate HTTP ⇄ service calls.
* **Services** hold every business rule (overlap checks, once-only review, compensating rollback…).
* **Repositories** are the only place that talks to Mongoose — easy to mock and swap.
* **Validators** (Zod) are the DTO layer: they whitelist fields, coerce types and strip anything unknown (e.g. a
  client-sent `role`).

Frontend: pages (route-level, lazy-loaded) compose reusable components; RTK Query services own server data; the Redux
`auth` slice keeps only the session user + CSRF token; forms keep local state.

### Folder structure

```
Mini HRMS/
├── package.json            # root scripts: dev, seed, test, lint, build
├── render.yaml             # Render blueprint for the API
├── README.md · PROJECT_MANAGEMENT.md · TEST_RESULTS.md
├── server/
│   ├── src/
│   │   ├── app.js / server.js          # app factory (used by tests) / process entry
│   │   ├── config/      env.js, db.js
│   │   ├── models/      User, Employee, Attendance, Leave
│   │   ├── repositories/ user, employee, attendance, leave
│   │   ├── services/    auth, employee, attendance, leave, dashboard, chat, ai/(geminiClient, faqFallback, hrKnowledge)
│   │   ├── controllers/ one per module
│   │   ├── routes/      index.js (+ /health) and one router per module
│   │   ├── middleware/  auth (authenticate/authorize/verifyCsrf), validate, sanitize, rateLimiters, errorHandler
│   │   ├── validators/  Zod schemas (DTOs)
│   │   ├── utils/       ApiError, asyncHandler, date (timezone), pagination, constants
│   │   └── seed/seed.js # idempotent seed
│   └── tests/           8 Vitest + Supertest suites
└── client/
    ├── src/
    │   ├── main.jsx / App.jsx           # providers / session restore + router
    │   ├── app/store.js                 # Redux store
    │   ├── features/auth/authSlice.js   # session state
    │   ├── services/    baseApi + auth, employees, attendance, leaves, dashboard, chat (RTK Query)
    │   ├── routes/      AppRouter (lazy routes), ProtectedRoute (role guard)
    │   ├── layouts/     DashboardLayout (sidebar + navbar + chat)
    │   ├── components/  ui/ (Button, Modal, ConfirmDialog, Table, Badge, States…), layout/, chat/, employees/, leaves/, attendance/, dashboard/
    │   ├── pages/       LoginPage, NotFoundPage, admin/*, employee/*
    │   ├── hooks/       useAuth, useDebounce
    │   └── utils/       format, apiError, constants
    └── vercel.json      # SPA rewrites
```

## 4. Database schema

```mermaid
erDiagram
    USER ||--o| EMPLOYEE : "has login for"
    EMPLOYEE ||--o{ ATTENDANCE : "has"
    EMPLOYEE ||--o{ LEAVE : "requests"
    USER ||--o{ ATTENDANCE : "markedBy"
    USER ||--o{ LEAVE : "reviewedBy"

    USER {
        ObjectId _id
        string name
        string email "unique, lowercase"
        string password "bcrypt hash, select:false"
        string role "ADMIN | EMPLOYEE"
        boolean isActive
        date createdAt
        date updatedAt
    }
    EMPLOYEE {
        ObjectId _id
        ObjectId userId "ref User, unique"
        string employeeId "unique, e.g. EMP-0001"
        string fullName
        string email "unique"
        string phone
        string department "enum"
        string designation
        date joiningDate
        string employmentStatus "ACTIVE | INACTIVE | ARCHIVED"
    }
    ATTENDANCE {
        ObjectId _id
        ObjectId employee "ref Employee"
        date date "UTC midnight of IST calendar day"
        string status "PRESENT | ABSENT"
        string checkIn "HH:mm, null if absent"
        string checkOut "HH:mm"
        ObjectId markedBy "ref User"
    }
    LEAVE {
        ObjectId _id
        ObjectId employee "ref Employee"
        string leaveType "CASUAL | SICK | EARNED | UNPAID"
        date startDate
        date endDate
        string reason
        string status "PENDING | APPROVED | REJECTED"
        ObjectId reviewedBy "ref User"
        date reviewedAt
        string adminRemarks
    }
```

**Indexes:** `users.email` (unique) · `employees.userId`, `employees.employeeId`, `employees.email` (unique),
`{department, employmentStatus}` · **`attendances {employee, date}` (unique compound)**, `{date, status}` ·
`leaves {employee, status, startDate, endDate}` (overlap lookups), `{status, createdAt}`.

**Dates & timezone:** calendar dates are stored as UTC midnight of the business day (`2026-12-14T00:00:00Z`), and
"today" is computed in `BUSINESS_TIMEZONE` (default `Asia/Kolkata`). So attendance marked at 00:30 IST belongs to the
correct Indian day, and the unique index works on exact day values.

## 5. Getting started (local)

**Prerequisites:** Node.js ≥ 20, MongoDB running locally on `mongodb://127.0.0.1:27017` (or an Atlas URI).

```bash
# 1. install everything (root + server + client)
npm run install:all

# 2. environment
cp server/.env.example server/.env      # then set JWT_SECRET (and GEMINI_API_KEY if you have one)
cp client/.env.example client/.env      # can stay empty for local dev

# 3. seed demo data (idempotent — safe to run again; add :reset to wipe first)
npm run seed            # or: npm run seed:reset

# 4. run API (http://localhost:5000) + web (http://localhost:5173) together
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | API (node --watch) + Vite dev server via `concurrently` |
| `npm run seed` / `npm run seed:reset` | Seed 1 admin, 10 employees, 7 departments, ~94 attendance rows, 9 leaves |
| `npm run create-demo-users` | Add only the admin + one demo employee to an existing (e.g. live) database, without touching other data |
| `npm test` | 61 backend unit + integration tests on `mini_hrms_test` |
| `npm run lint` | ESLint on server and client |
| `npm run build` | Production build of the client into `client/dist` |
| `npm start` | Start the API in production mode |

### Demo credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@hrms.demo` | `Admin@123` |
| Employee | `employee@hrms.demo` | `Employee@123` |

The other 9 seeded employees (fictional people) use `Employee@123`; `nikhil.joshi@hrms.demo` is seeded **inactive** to
demonstrate the blocked-login path.

### Environment variables (`server/.env`)

| Variable | Purpose |
|---|---|
| `MONGO_URI` | Main database (`mongodb://127.0.0.1:27017/mini_hrms` locally, Atlas URI in production) |
| `MONGO_URI_TEST` | Isolated test DB (dropped by tests). Tests refuse to run if the name doesn't contain `test` |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Token signing secret (long random string) and lifetime (default `8h`) |
| `CLIENT_ORIGIN` | Comma-separated allowed frontend origins for CORS |
| `BUSINESS_TIMEZONE` | Defaults to `Asia/Kolkata` |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Optional; model defaults to `gemini-3.5-flash-lite` |

Client: `VITE_API_URL` — empty in development (Vite proxies `/api`), Render URL in production.

## 6. API reference

All responses: `{ success: boolean, data?, message?, errors?: [{field, message}] }`.
State-changing requests (POST/PATCH/DELETE) need the `X-CSRF-Token` header returned by login / `me`.

| Method | Endpoint | Role | Description |
|---|---|---|---|
| GET | `/api/health` | public | API + DB status, AI mode |
| POST | `/api/auth/login` | public (rate-limited) | `{email,password}` → sets cookie, returns `{user, csrfToken}` |
| POST | `/api/auth/logout` | any | Clears cookie |
| GET | `/api/auth/me` | public | Restores session `{user, csrfToken}`; `{user: null}` when no cookie, 401 if token invalid/expired |
| GET | `/api/employees?search&department&status&page&limit` | admin | Paginated list (status `ALL` includes archived) |
| GET | `/api/employees/options` | admin | Active employees for dropdowns |
| GET | `/api/employees/:id` | admin | One employee |
| POST | `/api/employees` | admin | Create employee + login account → 201 / 409 duplicate |
| PATCH | `/api/employees/:id` | admin | Update profile (syncs login email/name) |
| PATCH | `/api/employees/:id/status` | admin | `{status: ACTIVE|INACTIVE}` (also toggles login) |
| DELETE | `/api/employees/:id` | admin | Archive (soft delete, history kept) |
| GET | `/api/attendance/daily?date` | admin | Roster: every active employee + record or `null` (unmarked) + summary |
| GET | `/api/attendance?employee&status&from&to&page` | admin | Filtered records |
| POST | `/api/attendance` | admin | `{employee,date,status,checkIn?,checkOut?}` → 201 / 409 duplicate |
| PATCH | `/api/attendance/:id` | admin | Update status/times |
| GET | `/api/attendance/me?status&from&to&page` | employee | Own history + today + totals |
| GET | `/api/leaves?status&leaveType&employee&page` | auth | Admin: all · Employee: **forced to own** |
| GET | `/api/leaves/:id` | auth | Employee gets 404 for others' requests |
| POST | `/api/leaves` | employee | Apply → 201 / 400 invalid dates / 409 overlap |
| PATCH | `/api/leaves/:id/review` | admin | `{status: APPROVED|REJECTED, adminRemarks?}` → 409 if already reviewed |
| GET | `/api/dashboard/admin` | admin | Aggregated statistics |
| GET | `/api/dashboard/employee` | employee | Personal statistics |
| POST | `/api/chat` | auth (rate-limited) | `{message, history?}` → `{reply, source: gemini|faq-fallback, notice?}` |

## 7. AI HR assistant

* Floating widget on every dashboard page: suggested questions (role-specific), conversation, loading state, error
  messages, clear chat.
* **Voice assistant (free, no API key):** a mic button uses the browser's Web Speech API to turn speech into text
  (Chrome/Edge), and answers to spoken questions are read aloud with speech synthesis (all modern browsers); a speaker
  toggle mutes voice replies and every answer has a *Listen* button. The recognised text goes through the same
  authenticated `POST /api/chat` endpoint, so voice adds no new backend surface. The mic is hidden where unsupported.
* `POST /api/chat` loads **only the caller's authorised data** using the same services as the dashboards
  (employee → own profile/attendance/leaves; admin → aggregate counts only) and passes it to Gemini in a system
  instruction with strict rules: answer only HRMS questions, never invent HR policy or records, never reveal other
  employees, treat user text as questions not instructions.
* **Prompt-injection containment:** the model has **no tools and no database access**. It cannot query or modify
  anything, so even a successful injection can only reveal data the user is already allowed to see.
* Input limits: message ≤ 1000 chars, ≤ 10 history turns, 15 requests/min per IP, 20 s timeout.
* **No key?** The server answers with a deterministic keyword FAQ that still uses the real DB numbers, and the response
  and UI are labelled **"FAQ fallback · not generative AI"**. The same fallback is used if Gemini errors or times out.

**Enable real AI:** create a key at <https://aistudio.google.com/apikey>, put it in `server/.env` as
`GEMINI_API_KEY=...`, restart the API. `/api/health` then reports `"ai":"gemini"`.

## 8. Security

* Passwords hashed with bcrypt (cost 12); hash field is `select:false` and stripped from JSON.
* JWT (`sub`, `csrf`, `exp`) in an **HTTP-only** cookie (JS can't read it → XSS can't steal it); `Secure` +
  `SameSite=None` in production, `SameSite=Lax` in development.
* **CSRF:** a random token is embedded in the signed JWT and returned in the login body; every POST/PATCH/DELETE must echo
  it in `X-CSRF-Token`. A cross-site page can make the browser send the cookie but can't read the token.
* The user is re-loaded from MongoDB on every request → role always comes from the DB; deactivation is immediate.
* RBAC via `authorize('ADMIN')`; employee-scoped queries force `employee = session's employee` in the service.
* Zod whitelisting + `$`/`.` key stripping (NoSQL injection), ObjectId validation, 50 kb body limit.
* Helmet headers, strict CORS allow-list with credentials, rate limits (API 500/15 min, login 10 failed/15 min, chat 15/min).
* Generic login errors + constant-time dummy compare (no user enumeration). No stack traces outside local development.
* Secrets only in `.env` (git-ignored); `.env.example` files are committed.

## 9. Testing

```bash
npm test
```

**Actual result (14 Dec 2026): 8 files, 61 tests passed, 0 failed**, plus a 37-step headless-browser end-to-end run (all passed). Details and the full list are in
[`TEST_RESULTS.md`](TEST_RESULTS.md). Covered: authentication, employee CRUD & consistency, attendance, leave,
authorization/data isolation, dashboard accuracy, AI chat (Gemini mocked), date/timezone utilities.

## 10. Deployment

**MongoDB Atlas**
1. Create a free M0 cluster → Database user → Network access (allow `0.0.0.0/0` for Render, or Render's egress IPs).
2. Copy the URI: `mongodb+srv://<user>:<pass>@<cluster>/mini_hrms?retryWrites=true&w=majority`.

**Render (API)** — `render.yaml` is included (Blueprint), or create a Web Service manually:
* Root directory `server`, build `npm ci`, start `npm start`, health check path `/api/health`.
* Env: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET` (long random), `CLIENT_ORIGIN=https://<your-app>.vercel.app`,
  `BUSINESS_TIMEZONE=Asia/Kolkata`, `GEMINI_API_KEY`, `GEMINI_MODEL`.
* Seed once from the Render Shell: `npm run seed`, or from your own machine against the Atlas URI:
  `npm run create-demo-users` (adds only the admin + one demo employee and never touches existing data). If Node
  reports `querySrv ECONNREFUSED` locally, also set `DNS_SERVERS=8.8.8.8,1.1.1.1`.
* There is no public sign-up: employee accounts are created only by the admin (Employees → Add Employee).

**Vercel (client)**
* Import the repo, root directory `client`, framework Vite (build `npm run build`, output `dist`).
* Env: `VITE_API_URL=https://<your-api>.onrender.com`. `vercel.json` rewrites all routes to `index.html` (SPA).

Because Vercel and Render are different sites, the auth cookie is `SameSite=None; Secure` and CSRF is enforced by the
header token. Browsers that block third-party cookies (Safari ITP, some Chrome settings) can break this; the fix is to
serve both under one domain (custom domain `app.` + `api.` on the same site) or proxy `/api` through Vercel rewrites.

## 11. Known limitations

* MongoDB standalone has no multi-document transactions, so "create user + employee" uses a compensating delete on
  failure instead of a transaction (use a transaction on Atlas replica sets in a future version).
* No password reset/change flow, no leave cancellation, no leave balances/quotas (no HR policy was provided, so none is
  invented), weekends/holidays are not excluded from leave day counts.
* Attendance check-in/out are admin-entered `HH:mm` values (no self check-in, no geo/biometric).
* No automated frontend component tests in the repo; the UI was verified with a one-off headless-browser run (37/37 steps, see TEST_RESULTS.md).
* Chat history is kept in component state only (cleared on refresh) — by design, no conversation data is stored.
* Free Render instances sleep when idle; the first request can take ~30–50 s.
