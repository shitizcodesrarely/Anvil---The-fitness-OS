# Anvil---The-fitness-OS

## About

ANVIL (The Fitness OS) is a fitness operating system for serious gym users who train consistently and want measurable progress: workout logging, progression, analytics, body metrics, nutrition tracking and achievements. Dark-first, minimal, performance-focused. It is not an AI product.

## Status

Early development.

- **Built:** authentication, app shell, design system, workout logger, exercise library and exercise detail (records, volume chart, history), and workout history (timeline, calendar, search, per-workout comparison with your previous performance).
- **Built on mock data:** dashboard.
- **Placeholder pages:** analytics, nutrition, achievements, profile, settings.
- **Not started:** muscle heatmap, body metrics, social features, mascot.

The built features have been exercised against a real database and in a simulated browser. They have not yet been checked in a real browser, and no automated tests are committed yet.

## Repository layout

| Folder | What it is |
|---|---|
| `frontend/` | React 19, Vite, Tailwind CSS 4, React Router, Recharts |
| `backend/` | Node.js, Express 5, MySQL (mysql2), JWT auth |

Each folder has its own README with details.

## Getting started

You need Node.js (a current LTS release) and a running MySQL server.

Backend:

```bash
cd backend
npm install
cp .env.example .env     # set your DB credentials and a long random JWT_SECRET
npm run db:init          # creates the database and tables
npm run db:seed          # loads the exercise library
npm run dev              # http://localhost:4000
```

Frontend, in a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev              # http://localhost:5173
```

On Windows, use `copy .env.example .env` instead of `cp`.

## 🎨 UI/UX Design

ANVIL — The Fitness OS is designed in Figma with a focus on **clean visual hierarchy, intuitive interactions, responsive layouts, and a professional fitness-focused experience**.

The Figma design serves as the visual source of truth for the implementation, ensuring consistency across the dashboard, workout system, analytics, nutrition, profile, and other core experiences.

> **Design philosophy:** Clean, purposeful, user-friendly, and attractive — with no unnecessary information or visual clutter.


1.https://www.figma.com/make/H2u12jXd2H4OWUI5p5WStk/Design-ANVIL-Dashboard?t=mSGcr08Sp266NKAg-1

2.https://www.figma.com/make/BZiwXKRFd7sk4MYLbrIqLa/Design-Settings-Page?t=3jfZNxcvngzPm1Va-1

3.https://www.figma.com/make/suNxkRO6DM9pMZF3jANGBd/Nutrition-Dashboard-Design?t=n1N83VGGDfSCT8Zv-1

4.https://www.figma.com/make/KXa8SHondcpvdlcwnUSDry/Design-Analytics-Section?t=xCo3GNO3pANSWeYs-1

5.https://www.figma.com/make/4sP1GLVZH2JEIyqmBrBm4Z/Workout-Logger-Design?t=GMd6sgPfqUc0VMwg-1

6.https://www.figma.com/make/G2oHMFsyORCIiBEPIaHIQm/Achievements-and-Progress-System?t=exW96k8hZyDL9EJL-1

7.https://www.figma.com/make/WtEYUZsvHiiDgfpUWaVFp4/Design-Exercise-Library?t=Sl0xHrX6CAl2D9ZR-1

8.https://www.figma.com/make/eTcZPSaDMhvwLsIyZRXjuk/Design-History-Page?t=Ay9x7fH0aWQtawrQ-1

9.https://www.figma.com/make/IV9buT9O0Ar0LVq15heYOl/Exercise-Detail-Screen-Design?t=k8GNR7QFT35bKA0x-1

10.https://www.figma.com/make/1aQlo4rcLzOc0f3Hau8vsa/Design-Profile-Page?t=mBvlBjWEaPuBpCNY-1

11.https://www.figma.com/make/yGqVy4d36rKKuOfPUhCd14/Create-Unified-Design-System?t=LXOKDDHC2hVkq3mq-1

12.https://www.figma.com/make/4sP1GLVZH2JEIyqmBrBm4Z/Workout-Logger-Design?t=GMd6sgPfqUc0VMwg-1 


## Working in VS Code

Open `anvil.code-workspace`. The workspace includes recommended extensions, tasks (install, create
tables, run backend and frontend together, check before committing) and a backend debug
configuration. From the repository root, `npm run install:all` installs both projects and
`npm run check` runs lint, a build and a backend syntax check.

See [docs/WORKFLOW.md](docs/WORKFLOW.md) for the branch, commit and pull request workflow, and for
how to apply updates safely.

## Known gaps

- The UI and the database schema were built from a written spec and are not yet reconciled with the Figma files above or with the DrawDB diagram.
- The dashboard reads mock data, not real workouts.
- No automated tests or CI yet.
- Before any public use: login rate limiting, token storage review, and an email provider for password reset.
