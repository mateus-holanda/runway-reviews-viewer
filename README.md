# Runway Reviews

A full-stack monorepo for monitoring iOS App Store reviews in real time. Track any number of apps, fetch reviews automatically on a schedule, and view them in a clean dashboard.

---

## Overview

| Layer | Technology | Port |
|---|---|---|
| **Backend** | Node.js + NestJS | `3001` |
| **Frontend** | React + Next.js 15 | `3000` |

The backend polls the Apple iTunes RSS feed every 30 minutes and stores reviews in a local JSON file. The frontend, built with the Next.js App Router, calls the backend directly from its server components and renders a fully server-side dashboard with minimal client-side JavaScript.

---

## Repository Structure

```
runway-assessment/
├── backend/          # NestJS REST API + polling service
│   ├── src/
│   │   ├── apps/         # Tracked-app CRUD
│   │   ├── reviews/      # Review query endpoints
│   │   ├── feed/         # iTunes RSS fetch & parse
│   │   ├── poller/       # Cron + on-demand poll orchestration
│   │   ├── storage/      # JSON file persistence
│   │   └── common/       # Shared TypeScript interfaces
│   ├── data/             # Runtime storage (storage.json written here)
│   └── README.md         # Backend documentation
│
├── frontend/         # Next.js 15 App Router dashboard
│   ├── app/              # Pages, layouts, server actions, route handlers
│   ├── components/       # Server and client components
│   ├── lib/              # Server-side API client + utilities
│   ├── types/            # Shared TypeScript interfaces
│   └── README.md         # Frontend documentation
│
└── README.md         # This file
```

---

## How It Works

```
┌─────────────────────────────────────────────────────┐
│                     Browser                         │
│  (HTML rendered server-side — minimal JS sent)      │
└─────────────────────┬───────────────────────────────┘
                      │ HTTP
┌─────────────────────▼───────────────────────────────┐
│              Next.js 15 (port 3000)                 │
│                                                     │
│  Server Components ──▶ fetch data on the server     │
│  Server Actions    ──▶ add / remove apps            │
│  Route Handler     ──▶ POST /api/poll (proxy)       │
└─────────────────────┬───────────────────────────────┘
                      │ HTTP (server-to-server)
┌─────────────────────▼───────────────────────────────┐
│              NestJS (port 3001)                     │
│                                                     │
│  AppsController    GET/POST/DELETE /apps            │
│  ReviewsController GET /reviews, /reviews/recent    │
│  PollerController  POST /reviews/poll               │
│  PollerService     @Cron every 30 min ──────────┐   │
└────────────────────────────────────────────┬────┼───┘
                                             │    │
┌────────────────────────────────────────────▼────▼───┐
│              data/storage.json                      │
│  { apps, reviews, lastPolledAt }                    │
└─────────────────────────────────────────────────────┘
                                             │
                         ┌───────────────────▼──────┐
                         │   iTunes RSS API (Apple) │
                         │  /customerreviews/id=…   │
                         └──────────────────────────┘
```

---

## Quick Start

### Prerequisites

- **Node.js** ≥ 20
- **npm** ≥ 10

### 1. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env.local
```

The defaults work out of the box for local development — no changes needed.

### 3. Start the backend

```bash
cd backend
npm run start:dev
```

The NestJS server starts on **http://localhost:3001**. It seeds two default apps (Snapchat and YouTube) on first run and begins polling immediately.

### 4. Start the frontend

```bash
cd frontend
npm run dev
```

The Next.js dev server starts on **http://localhost:3000**. Open it in your browser.

### 5. Fetch reviews

Click **Refresh All** on the dashboard (or wait up to 30 minutes for the automatic cron) to populate the review feed.

---

## Features

### Dashboard (home page)
- **Stats bar** — apps tracked, new reviews in the last 48 hours, average rating across recent reviews.
- **App cards** — each tracked app shows a 48-hour review badge and a link to its detail page. Apps can be added or removed from the dashboard.
- **Recent reviews feed** — all reviews from the last 48 hours across every app, shown newest-first in a two-column grid.

### App detail page (`/apps/:appId`)
- Overall stats: total review count, average star rating, 48-hour count.
- Full review history, newest-first, with animated skeleton loading via React Suspense streaming.
- Per-app poll button to refresh reviews for just that one app.

### Add / remove apps
- Add any iOS app by ID (found in the App Store URL after `/id`).
- Remove an app — deletes the app and all its stored reviews.

### On-demand polling
- **Refresh All** — polls every tracked app simultaneously.
- **Poll Now** (app detail page) — polls a single app.

---

## Running Tests (Backend)

```bash
cd backend
npm test           # All unit tests
npm run test:cov   # With coverage report
npm run test:ci    # CI mode
```

The test suite covers all service methods and controller endpoints without hitting the iTunes API or the filesystem — all external dependencies are mocked.

---

## Tech Stack

### Backend
| | |
|---|---|
| **Runtime** | Node.js ≥ 20 |
| **Framework** | NestJS 10 |
| **Scheduler** | `@nestjs/schedule` (cron) |
| **Validation** | `class-validator` + `class-transformer` |
| **HTTP client** | Node built-in `https` |
| **Storage** | JSON file (`data/storage.json`) |
| **Test** | Jest + `@nestjs/testing` |

### Frontend
| | |
|---|---|
| **Framework** | Next.js 15 (App Router) |
| **UI library** | React 19 |
| **Styling** | Tailwind CSS 3 |
| **Language** | TypeScript 5 |
| **Fonts** | Inter via `next/font/google` |

---

## Deployment

Both services can be deployed independently with no configuration changes beyond environment variables.

### Frontend → Vercel

1. Import the repo in [vercel.com](https://vercel.com).
2. Set **Root Directory** to `frontend`.
3. Add environment variable: `BACKEND_URL=https://your-backend.onrender.com`
4. Deploy.

### Backend → Render

1. Create a **Web Service** in [render.com](https://render.com).
2. Set **Root Directory** to `backend`, **Build Command** to `npm install && npm run build`, **Start Command** to `npm start`.
3. Add a **Disk** mounted at `/data` (required for data persistence across redeploys).
4. Add environment variables:
   ```
   FRONTEND_URL=https://your-frontend.vercel.app
   DATA_DIR=/data
   ```
5. Deploy.

After both are live, update `BACKEND_URL` in Vercel to the Render service URL and trigger a redeploy.

> See [`backend/README.md`](./backend/README.md) and [`frontend/README.md`](./frontend/README.md) for detailed per-service documentation.

---

## Finding an App ID

The App ID is the number in the App Store URL:

```
https://apps.apple.com/us/app/snapchat/id447188370
                                           ─────────
                                           App ID: 447188370
```

Any public iOS app on the US App Store can be tracked. Apps with very few or no English reviews may show an empty feed.
