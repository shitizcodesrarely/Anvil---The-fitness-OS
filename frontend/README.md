# ANVIL — Design System & Component Library

Foundation layer for the ANVIL fitness OS: design tokens (color, type,
radius, shadow) plus the core UI primitives everything else is built from.

This is step 3–5 of the build order in the master spec (unified design
tokens → reusable components → layout system). Modules (Dashboard,
Workout Logger, etc.) are not built yet — this package is the ground
floor they'll sit on.

## Run it

```bash
npm install
npm run dev
```

`src/App.jsx` is a showcase page — every token and component rendered
together — not a product screen. Use it for visual QA as new components
are added.

## Design direction

**Dark-first, forge-themed, restrained.** One warm accent (ember — a
molten orange, `#FF6B35`) reserved for primary actions and key
highlights, paired with a cool structural accent (steel, `#6C8EAE`) for
secondary emphasis/selection. Everything else is graphite-neutral so
the two accents keep their meaning instead of competing with a rainbow
of card colors.

Radius is scaled by role rather than flattened to one value: 4px for
chips/badges, 8px for interactive controls (inputs, buttons), 12px for
cards, 20px for modals. This is a deliberate reaction against the
generic "one border-radius on everything" SaaS-card look.

Type pairs **Space Grotesk** (headings, stat numbers, PRs — anything
that reads as data) with **Inter** (UI text, body copy, labels). Stat
figures use tabular numerals (`.font-display`) so weight/rep columns
align.

## Token system

All tokens live in `src/index.css` under `@theme` (Tailwind v4's
CSS-native config). Never hardcode a hex value or a one-off radius in a
component — extend the token file instead so the whole product stays
on one palette.

The palette, type and layouts are provisional: they were chosen from the
written spec and have not yet been reconciled with the Figma files.

| Token | Role |
|---|---|
| `--color-bg` | App background |
| `--color-surface` / `--color-surface-elevated` / `--color-surface-hover` | Card and panel layers |
| `--color-border` / `--color-border-subtle` | Hairlines |
| `--color-ink` / `--color-ink-muted` / `--color-ink-faint` | Text, in descending emphasis |
| `--color-ember` / `--color-ember-hover` / `--color-ember-muted` | Primary accent |
| `--color-steel` / `--color-steel-muted` | Secondary accent |
| `--color-success` / `--color-warning` / `--color-danger` (+ `-muted`) | Semantic states |
| `--radius-xs` `-sm` `-md` `-lg` | 4 / 8 / 12 / 20px |
| `--shadow-sm` `-md` `-glow` | Soft shadows; `glow` is ember-only, used sparingly (e.g. an active/live workout state) |

## Components (`src/components/ui`)

- **Button** — `primary` / `secondary` / `outline` / `ghost` / `danger`, `sm` / `md` / `lg`, loading + icon support. One `primary` per view.
- **Input** — label, hint, error, leading icon, suffix.
- **Select** — accessible custom dropdown (keyboard nav, `role="listbox"`); use this instead of a native `<select>` for visual consistency.
- **Tabs** — segmented control with optional icons.
- **Card** — base surface, plus `Card.Header` / `Card.Title` / `Card.Action` for the title-left, action-right header pattern used across the dashboard, history and analytics modules.
- **Modal** — portal, focus-on-open, restores focus on close, `Escape` to close, scroll lock.
- **ProgressRing** — SVG circular progress for daily targets (workout completion, calorie/macro rings).
- **Badge** — status/tag chip, 6 variants matching the semantic + accent tokens.
- **Checkbox** — custom styled, accessible via a visually-hidden native input.

Import from the barrel:

```jsx
import { Button, Card, Badge } from "./components/ui";
```

## Layout system

`src/components/layout` holds the app shell:

- **Sidebar** — desktop only (`md:` and up), collapsible to an icon
  rail, grouped into Overview / Train / Track / You sections, active
  route gets an ember left-edge indicator.
- **MobileTabBar** — mobile only, fixed to the bottom, 5 slots:
  Dashboard, Workout, Library, Nutrition, Profile. History, Analytics,
  Achievements and Settings don't fit a 5-item bar, so on mobile
  they're one tap away from Profile instead (see the shortcut list in
  `pages/Profile.jsx`); on desktop they're always visible in the
  sidebar.
- **AppShell** — composes both around a routed `<Outlet />`.
- **PageHeader** — the title bar every routed page opens with.

Navigation is driven from one config, `src/lib/nav.js` — add a module
there once and both the sidebar and the mobile bar pick it up.

Routing is React Router. `/` redirects to `/dashboard`. Every module
route currently renders a placeholder (icon + one line saying what's
coming) via `components/layout/ModulePlaceholder` — swap each page's
placeholder for real content as that module gets built. The design
system showcase is still reachable at `/design-system` (no app chrome,
dev-only), with an "Open app" link back into `/dashboard`.

## Authentication

`src/context/AuthContext.jsx` is the session source of truth: it holds
the current `user`, persists the JWT in `localStorage`, and exposes
`login`, `register`, `logout`, `forgotPassword`, `resetPassword`. On
load it calls `GET /auth/me` with whatever token is stored to
rehydrate the session (or clear it, if the token's stale) — `loading`
covers that check so routes don't flash a redirect to `/login` first.

All requests go through `src/lib/api.js`, one `axios` instance reading
`VITE_API_URL` (see `.env.example`). `ProtectedRoute`
(`components/auth/ProtectedRoute.jsx`) wraps every route inside
`AppShell` — no session, no access, redirected to `/login` with the
original path preserved so login sends you back where you started.

Pages: `pages/auth/{Login,Register,ForgotPassword,ResetPassword}.jsx`,
sharing `components/auth/AuthLayout.jsx` for the centered-card look.
`/reset-password?token=...` is the link a real email would contain;
until an email provider is wired up on the backend, the dev flow shows
that link directly on the "check your email" screen.

This needs the backend running (see the `backend/` folder)
and a MySQL server with the schema applied — the app has nothing to
log into otherwise.

## Dashboard

`pages/Dashboard.jsx` is the first module with real content: today's
workout, streak/XP, weekly activity (Recharts bar chart), nutrition
rings, personal records, recent workouts, a body-weight sparkline,
muscle volume by group, and an achievements preview — 9 cards,
deliberately not more, per the spec's "prioritize hierarchy, don't
create dozens of cards."

**Data comes from `src/mocks/dashboard.mock.js`**, isolated behind
`src/hooks/useDashboardData.js` — a hook that simulates network
latency and returns `{ data, loading }`. Every dashboard component
takes its data as props and has no idea whether it came from the mock
or a real endpoint. Swapping to the real thing later means replacing
the body of that one hook with `await api.get("/dashboard")` — no
component changes.

Chart colors live in `src/lib/chartColors.js` as literal hex values,
kept in sync by hand with the tokens in `index.css` — Recharts doesn't
reliably resolve CSS custom properties.

The muscle volume card here is a simple sorted bar list, not the
interactive anatomical heatmap — that's its own dedicated feature
later in the build order (front/back body, per-muscle intensity,
tooltips). This card is just the dashboard-level summary of the same
underlying data.

## Workout Logger

The primary experience, and the first module with a real backend
behind it (see the workout routes in `backend/`). `hooks/useWorkoutSession.js`
owns all of the session state — start, pause/resume, add/remove/reorder
exercises, log/edit/delete sets, complete — and every mutation swaps
in the fresh session the API returns, so the UI never has to reconcile
partial state by hand.

- **One open session at a time.** Starting a workout while one's
  already active/paused just returns that session instead of creating
  a duplicate — refreshing the page or navigating away and back
  resumes exactly where you left off.
- **Rest timer** (`hooks/useRestTimer.js`) starts automatically when a
  set is marked complete; it's local-only (not persisted), by design —
  losing the countdown on refresh is fine, losing your logged sets
  isn't.
- **Previous best** is fetched per exercise (`GET
  /exercises/:id/last-performance`) and shown both as a line above the
  sets and as placeholder text in the weight/rep inputs.
- **Reordering** is up/down buttons, not drag-and-drop — simpler, and
  works identically on mobile and desktop. Revisit if that feels
  wrong once there's real usage.
- Exercises come from the same seeded list the backend ships with
  (`backend/src/db/exerciseSeed.js`) via the picker modal's search —
  this is standing in for the full Exercise Library module.

## Exercise Library and Exercise Detail

`/library` is a searchable, filterable catalog; `/library/:id` is the
page for one exercise.

- **Library:** text search plus muscle / equipment / category / difficulty
  filters, an All / Favorites tab, and a star on every card. Filters are
  applied server-side. `hooks/useExerciseLibrary.js` debounces search and
  derives `loading` from which filter set the current results answer, so
  there's no flash of stale results. A muscle filter matches an exercise's
  primary muscle *or* any secondary muscle.
- **Detail:** demonstration, instructions, primary and secondary muscles,
  equipment, difficulty, your personal records (heaviest, estimated 1RM,
  best set volume, most reps), a volume-per-session chart, and your full
  history for that exercise.
- Records and history only count sets you marked complete in sessions you
  finished, so an abandoned or half-logged workout can't inflate a PR.
- Empty states are icon + one sentence + at most one action. The mascot
  replaces the icon in `components/exercise/EmptyState.jsx` once it exists.
- **Demonstrations:** nothing is shown yet. The `demo_url` column exists
  and the page renders an image or video when it's set, but no media has
  been sourced. It needs licensed assets, not placeholders.

`MetricCard` was added to `components/ui` for the records grid and will
be reused by Analytics and Profile.

## History

`/history` has two views of your finished workouts. Both share the search
box (workout or exercise name) and the training-mode filter.

- **Timeline:** newest first, grouped by month, with a Show more button.
- **Calendar:** a Monday-first month grid. Days with workouts show dots,
  and selecting a day lists that day's workouts. The calendar requests
  only the visible month, using month boundaries in your own timezone.
- **Workout detail (`/history/:id`):** duration, volume, exercises and
  sets, then each exercise's sets and how it compares with the last time
  you did it (volume and estimated 1RM, up or down), or a First time
  badge. Exercises link to their library page.

Duration includes pauses, because pauses are not tracked. Only completed
sets are counted anywhere in History.

Along the way `EmptyState` moved into `components/ui`, and training-mode
labels now live in one place, `lib/modes.js`.

## What's deliberately not here yet

Analytics, Nutrition, Achievements, Profile and Settings are still
placeholder pages. Dashboard is still mock-data-only: it doesn't read the
workouts you log yet, so its Recent workouts card does not match History.
Records are computed from logged sets on request, but there is no PR
*detection* during a workout, no muscle heatmap, and no mascot.
