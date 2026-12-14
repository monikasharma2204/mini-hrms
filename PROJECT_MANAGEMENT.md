# Project Management Plan — Leading a 3-Developer Team

> This is a **plan for how I would run the project with a team**. The assignment itself was built by me alone
> (with AI-assisted development); no actual team worked on it.

## Roles and ownership

| Developer | Owns | First deliverables |
|---|---|---|
| **Dev 1 — Frontend** | React + Vite, Redux Toolkit/RTK Query, UI/UX, dashboards, responsiveness, API integration | Design tokens + reusable components, layouts/routing, login, then module pages against mocked API |
| **Dev 2 — Backend** | Express, auth (JWT/bcrypt/CSRF), RBAC, business rules, REST APIs, Gemini integration | Auth + middleware chain, employees/attendance/leave services, error format, chat endpoint |
| **Dev 3 — Data & Quality** | MongoDB schemas, indexes, seed data, test infrastructure, CI, deployment | Models + indexes, idempotent seed, Vitest/Supertest harness, Atlas/Render/Vercel setup |
| **Me — Lead** | Architecture, API contract, task breakdown, code reviews, integration, risk & deadline management | Contract doc, Kanban board, branch rules, daily sync |

## How work is coordinated

1. **API contract first (Day 1).** I write the endpoint table (README §6): URL, method, role, request body,
   response envelope `{success, data, message, errors}`, status codes. Frontend builds against it with RTK Query
   (mocked responses if needed) while backend implements it — the two streams run in parallel instead of waiting.
2. **Dependencies made explicit.** Schemas (Dev 3) → services (Dev 2) → real integration (Dev 1). Auth endpoints are
   the critical path and are delivered first.
3. **Git workflow.** `main` (always deployable) ← `develop` ← `feature/<area>-<short-name>` branches.
   Small PRs, conventional commits, **at least one reviewer** (I review all PRs; Dev 3 reviews backend for tests).
   CI runs lint + tests + build on every PR; no merge on red.
4. **Kanban** (GitHub Projects / Jira): Backlog → Ready → In Progress (WIP limit 2 per dev) → Review → Testing → Done.
   Each card has acceptance criteria (e.g. *"duplicate attendance returns 409 and DB has a unique index"*).
5. **Daily 15-min stand-up** (done / next / blocked) and an end-of-day integration build on `develop`.
6. **Definition of Done:** acceptance criteria met, tests written and passing, reviewed, works on mobile and desktop,
   no console errors, documented if it changes the API.

## Milestones (realistic team timeline — 2 weeks, 3 devs)

| Day | Milestone |
|---|---|
| 1 | Kick-off, requirements, API contract, repo + CI, design tokens |
| 2–3 | Auth end-to-end (login, cookie, CSRF, RBAC), schemas + seed, layout & login UI |
| 4–6 | Employee management + attendance (API + UI + tests) |
| 7–8 | Leave management + dashboards (aggregations, charts) |
| 9 | AI assistant (Gemini + fallback), security hardening (rate limits, sanitization) |
| 10–11 | Integration testing, bug bash, responsiveness & accessibility pass |
| 12 | Staging deploy (Atlas/Render/Vercel), UAT with stakeholders |
| 13 | Fixes, documentation, demo rehearsal |
| 14 | Production release + buffer |

## Accelerated two-hour solo timeline (what was actually planned for this assignment)

| Minutes | Focus |
|---|---|
| 0–10 | Inspect environment (Node, MongoDB service), project structure, dependencies |
| 10–35 | Schemas & indexes, auth/CSRF/RBAC middleware, services & REST APIs, seed |
| 35–65 | React foundation: store, RTK Query services, layout, reusable UI, pages |
| 65–80 | Integration through the Vite proxy, AI chat (Gemini + labelled fallback) |
| 80–100 | 60 automated tests, lint, build, smoke tests, fixes |
| 100–120 | README, ER diagram, test results, interview prep, submission checklist |

## Risk management

| Risk | Mitigation |
|---|---|
| Frontend blocked by backend | Contract-first + mocked RTK Query responses |
| Data integrity bugs (duplicates, double approvals) | Enforced **in the database** (unique indexes, atomic conditional updates), not only in UI |
| Timezone bugs around midnight | Single date utility, business timezone config, unit tests |
| Security regressions | Central middleware chain, authorization tests in CI |
| AI cost/outage/leakage | Server-side key, rate limits, timeout, labelled fallback, no tools/DB access for the model |
| Scope creep / deadline | MoSCoW prioritisation; "Must" = acceptance criteria; nice-to-haves (leave balances, payroll) deferred |
| Key-person dependency | Mandatory reviews, README/architecture docs, pairing on critical paths |

## Progress tracking

Burn-down on the Kanban board, milestone demo every 2–3 days, risk log reviewed at stand-up, and a red/amber/green
status note to stakeholders twice a week. If a milestone slips, I re-plan scope (cut "Could" items) before moving the
deadline.
