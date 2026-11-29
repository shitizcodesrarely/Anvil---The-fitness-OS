# ANVIL API — auth module

Express + MySQL backend. This first slice covers authentication only:
register, login, forgot/reset password, session check. Everything else
in the master spec (workouts, exercises, nutrition, etc.) gets its own
routes/controllers/tables added the same way as the corresponding
frontend module gets built.

## Setup

You need a MySQL server running locally (or reachable) — this doesn't
start one for you.

```bash
npm install
cp .env.example .env      # then fill in DB credentials + a real JWT_SECRET
npm run db:init           # creates the `anvil` database and its tables
npm run db:seed            # loads ~20 exercises so the logger has something to pick from
npm run dev                # starts on http://localhost:4000
```

`JWT_SECRET` has no default — pick a long random string
(`openssl rand -hex 32` works) and put it in `.env`. The server won't
boot without one.

## How this connects to the frontend

The frontend's `.env` needs `VITE_API_URL=http://localhost:4000/api`
(already the default in its `.env.example`). `FRONTEND_URL` here is
used for the CORS allow-list, so it needs to match whatever origin the
frontend actually runs on.

## Endpoints

| Method | Path | Auth | Body |
|---|---|---|---|
| POST | `/api/auth/register` | — | `{ name, email, password }` |
| POST | `/api/auth/login` | — | `{ email, password }` |
| GET | `/api/auth/me` | Bearer token | — |
| POST | `/api/auth/forgot-password` | — | `{ email }` |
| POST | `/api/auth/reset-password` | — | `{ token, password }` |
| GET | `/api/exercises` | Bearer token | query: `search`, `category`, `equipment`, `muscle`, `difficulty`, `favorites=true` |
| GET | `/api/exercises/filters` | Bearer token | — |
| GET | `/api/exercises/:id` | Bearer token | — |
| GET | `/api/exercises/:id/history` | Bearer token | — |
| GET | `/api/exercises/:id/last-performance` | Bearer token | — |
| PUT / DELETE | `/api/exercises/:id/favorite` | Bearer token | — (both idempotent) |
| POST | `/api/workouts` | Bearer token | `{ name, trainingMode }` |
| GET | `/api/workouts/active` | Bearer token | — |
| PATCH | `/api/workouts/:id/status` | Bearer token | `{ status }` |
| POST | `/api/workouts/:id/exercises` | Bearer token | `{ exerciseId }` |
| DELETE | `/api/workouts/:id/exercises/:sessionExerciseId` | Bearer token | — |
| PATCH | `/api/workouts/:id/exercises/reorder` | Bearer token | `{ orderedIds: [...] }` |
| POST | `/api/workouts/:id/exercises/:sessionExerciseId/sets` | Bearer token | `{ weightKg, reps, rpe, notes }` |
| PATCH | `/api/workouts/:id/sets/:setId` | Bearer token | any of the above + `{ completed }` |
| DELETE | `/api/workouts/:id/sets/:setId` | Bearer token | — |
| GET | `/api/workouts/history` | Bearer token | query: `search`, `mode`, `from`, `to`, `limit` (1-200, default 50), `offset` |
| GET | `/api/workouts/:id` | Bearer token | — (finished workouts only) |

`register` and `login` both return `{ token, user }`. Send the token
back as `Authorization: Bearer <token>` on everything else. Every
workout mutation returns `{ session }` — the full session, freshly
reloaded — so the frontend never has to reconcile partial updates.

`POST /api/workouts` is idempotent: if the user already has an
active/paused session, it's returned instead of creating a second one.
Only one open session per user is allowed at a time.

## Exercises

`npm run db:seed` loads 20 common compound/isolation exercises, with
step-by-step instructions (`src/db/exerciseSeed.js`,
`src/db/exerciseInstructions.js`). It upserts on name, so re-running is
safe. Exercises are seeded, not user-editable yet.

`/exercises/:id/history` returns your completed sessions for that
exercise, all-time records, and a volume-per-session series. Only sets
marked complete, in completed sessions, count. Records are **computed on
read** from the logged sets (nothing is stored, so they can't drift), and
estimated 1RM uses the Epley formula (`src/utils/strength.js`). That
util is the seed of the Progressive Overload Engine.

## Workout history

`GET /api/workouts/history` lists finished workouts, newest first, with
`{ total, sessions }`. `GET /api/workouts/:id` returns one finished
workout with each exercise compared against the last time you did it.

- Only finished workouts appear. An open or paused session has no history
  page, and neither does another user's workout (both return 404).
- Only sets marked complete count, everywhere: volumes, set counts, and
  the detail view. An exercise that was added but never performed is
  dropped from counts, detail and search.
- `search` matches the workout name or any exercise you actually performed
  in it.
- `from` is inclusive and `to` is exclusive. The client sends them so that
  day and month boundaries follow the viewer's timezone. The calendar does
  this for the month it is showing.
- The comparison is with the most recent earlier finished workout that
  contained the same exercise (ties on finish time are broken by id). The
  response includes that workout's sets and the volume and estimated-1RM
  differences.
- Duration is finish time minus start time. Pauses are not tracked, so it
  includes them.
- Route order matters: `/active` and `/history` are declared before
  `/:id`, otherwise `:id` would swallow them.

## Upgrading an existing database

`npm run db:init` is safe to re-run on a database created by an earlier
version. `CREATE TABLE IF NOT EXISTS` doesn't add columns to existing
tables, so `src/db/init.js` also checks for and adds any missing columns
(currently `exercises.instructions` and `exercises.demo_url`). Run
`db:init` then `db:seed` after pulling an update.

## No email provider yet

`forgot-password` doesn't send an actual email — nothing's configured
to send one yet. In development it logs the reset link to the server
console and also returns it in the response body as `devToken` (only
when `NODE_ENV !== "production"`). Wire up a real provider (Postmark,
SES, Resend, whatever you use) in `auth.controller.js` where that
comment is, before this goes anywhere near production.

## Schema

`src/db/schema.sql` defines `users` and `password_reset_tokens` only —
scoped to what auth needs right now, per the "don't invent unnecessary
tables" rule in the master spec. `npm run db:init` applies it
idempotently (`CREATE ... IF NOT EXISTS`), so it's safe to re-run.

Once the DrawDB reference schema is reachable, reconcile column names
here against it before other modules start adding their own tables —
easier to fix now than after workouts/exercises depend on `users.id`.

## Security notes for later

- Rate-limit `/login` and `/forgot-password` before this is public —
  nothing currently stops repeated guesses.
- The reset token is a single long-lived (1 hour) token, not a
  short-code + confirmation flow. Fine for now, worth revisiting.
- CORS currently allows one origin (`FRONTEND_URL`). Add more only as
  needed (e.g. a deployed frontend URL alongside localhost).

## What's deliberately not here yet

- **Live PR detection.** Records are computed on request for the
  exercise page, but `session_sets.is_pr` still isn't set when a set is
  logged — that's the Progressive Overload Engine, its own
  dedicated feature later in the build order (estimated 1RM, volume
  records, rep records, automatic improvement detection). Right now
  it's always `false`.
- **Exercise management and demonstration media.** Exercises are
  seeded, not CRUD-able, and `demo_url` is empty for all of them.
  Uploads are the job for Multer once licensed demonstration assets
  exist.
- **DrawDB reconciliation.** The schema here was derived from the
  written spec, not from the DrawDB diagram (it blocks automated
  access). `user_favorite_exercises`, `exercises.instructions` and
  `exercises.demo_url` are my additions. Export the diagram as SQL and
  these tables should be diffed against it before more modules build
  on them.
- Body metrics, nutrition, achievements, analytics — no tables yet.
  Added the same way `exercises`/`workout_sessions` were: alongside
  the frontend module that needs them.

## Tested against a real database

Every endpoint above — including the full workout flow (start, dedupe
on double-start, add/reorder/remove exercises, log/complete/delete
sets, complete-workout volume calculation, last-performance lookup)
was run end to end against a real MariaDB instance while building
this, not just boot-tested. Worth your own pass before trusting it
further, but it's not unverified code.
