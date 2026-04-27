# Runway Reviews — Backend

A NestJS service that polls the Apple iTunes RSS feed to collect iOS App Store reviews, stores them persistently, and exposes a REST API consumed by the frontend.

---

## What It Does

- **Tracks multiple apps** — maintains a list of iOS app IDs to monitor, seeded with Snapchat and YouTube by default.
- **Polls the App Store** — fetches up to 5 pages of reviews per app from the iTunes RSS feed every 30 minutes automatically, and on demand via the API.
- **Persists reviews to disk** — stores apps, reviews, and last-polled timestamps in a single JSON file that survives process restarts.
- **Deduplicates** — reviews are upserted by ID so repeated polls never create duplicates.
- **Exposes a REST API** — endpoints to manage apps, query reviews (all or recent), and trigger manual polls.

---

## Architecture

```
backend/src/
├── app.module.ts               # Root module — wires everything together
├── main.ts                     # Bootstrap, CORS, port
├── common/
│   └── interfaces/
│       ├── app.interface.ts    # App shape
│       ├── review.interface.ts # Review shape
│       └── storage.interface.ts# Top-level StorageData shape
├── storage/
│   ├── storage.module.ts
│   └── storage.service.ts      # Reads/writes storage.json; single source of truth
├── feed/
│   ├── feed.module.ts
│   └── feed.service.ts         # Fetches & parses the iTunes RSS JSON feed
├── apps/
│   ├── apps.module.ts
│   ├── apps.controller.ts      # CRUD endpoints for tracked apps
│   ├── apps.service.ts
│   └── dto/create-app.dto.ts   # Validates incoming app creation body
├── reviews/
│   ├── reviews.module.ts
│   ├── reviews.controller.ts   # GET /reviews and GET /reviews/recent
│   └── reviews.service.ts      # Filtering logic; delegates storage to StorageService
└── poller/
    ├── poller.module.ts
    ├── poller.controller.ts    # POST /reviews/poll and /reviews/poll/:appId
    └── poller.service.ts       # Orchestrates fetch → save → timestamp; runs on cron
```

### Request flow

```
HTTP client / frontend
  └─▶ Controller (validates input, routes)
        └─▶ Service (business logic)
              └─▶ StorageService (persistence)

Cron (every 30 min)
  └─▶ PollerService.scheduledPoll()
        └─▶ FeedService.fetchReviews()   ──▶ iTunes RSS API
        └─▶ ReviewsService.saveReviews() ──▶ StorageService
```

### Module dependency graph

```
AppModule
├── StorageModule          (global singleton, no deps)
├── FeedModule             (no deps)
├── AppsModule             ← StorageModule
├── ReviewsModule          ← StorageModule
└── PollerModule           ← AppsModule, FeedModule, ReviewsModule, StorageModule
```

---

## Tech Stack & Rationale

| Technology | Version | Reason |
|---|---|---|
| **NestJS** | 10 | Opinionated structure (modules, DI, decorators) that enforces SOLID out of the box; built-in scheduler (`@nestjs/schedule`) for cron jobs; `class-validator` integration for DTO validation |
| **Node.js `https`** | built-in | The iTunes RSS feed is a simple HTTPS GET — no HTTP client library needed; keeps dependencies minimal |
| **`@nestjs/schedule`** | 4 | Declarative cron via `@Cron()` decorator; avoids rolling a manual `setInterval` |
| **`class-validator` + `class-transformer`** | latest | Declarative input validation on DTOs (`@IsString`, `@Matches`) with zero custom guard code |
| **JSON file storage** | n/a | The spec explicitly allows "something as simple as writing to an external file"; avoids a database dependency while keeping the data fully portable and human-readable |

No ORM, no database driver, no HTTP client library — the only non-framework runtime dependencies are NestJS itself and the scheduler.

---

## Data Models

```typescript
interface App {
  id: string;        // Numeric string — the iTunes app ID
  name: string;      // Human-readable label
  addedAt: string;   // ISO 8601 timestamp
}

interface Review {
  id: string;        // iTunes review ID (used for deduplication)
  appId: string;     // Parent app ID
  author: string;
  rating: number;    // 1–5
  title: string;
  content: string;
  submittedAt: string; // From iTunes `updated` field (ISO 8601)
  fetchedAt: string;   // When our service fetched it
}
```

Storage file (`data/storage.json`):
```json
{
  "apps": [...],
  "reviews": [...],
  "lastPolledAt": { "<appId>": "<ISO timestamp>" }
}
```

---

## API Reference

### Apps

| Method | Path | Body | Description |
|---|---|---|---|
| `GET` | `/apps` | — | List all tracked apps |
| `GET` | `/apps/:appId` | — | Get one app (404 if not found) |
| `POST` | `/apps` | `{ appId, name }` | Add a new app to track (409 if duplicate) |
| `DELETE` | `/apps/:appId` | — | Remove app and all its reviews (204) |

`POST /apps` validation rules:
- `appId` — required, must be a numeric string (matches `/^\d+$/`)
- `name` — required, non-empty string

### Reviews

| Method | Path | Query params | Description |
|---|---|---|---|
| `GET` | `/reviews` | `?appId=` (optional) | All reviews, newest first |
| `GET` | `/reviews/recent` | `?appId=`, `?hours=` (default 48) | Reviews within the time window |

### Polling

| Method | Path | Description |
|---|---|---|
| `POST` | `/reviews/poll` | Trigger a poll for all tracked apps |
| `POST` | `/reviews/poll/:appId` | Trigger a poll for one specific app |

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 20
- **npm** ≥ 10

### Installation

```bash
cd backend
npm install
```

### Environment

```bash
cp .env.example .env
```

Available variables:

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3001` | Port the HTTP server listens on |
| `FRONTEND_URL` | `http://localhost:3000` | Allowed CORS origin |
| `DATA_DIR` | `./data` | Directory where `storage.json` is written |

### Development (watch mode)

```bash
npm run start:dev
```

NestJS watches for file changes and recompiles automatically.

### Production

```bash
npm run build   # Compiles TypeScript to dist/
npm start       # Runs dist/main.js
```

### Running Tests

```bash
npm test              # Run all unit tests once
npm run test:watch    # Watch mode
npm run test:cov      # With coverage report
npm run test:ci       # CI mode (no interactivity, coverage enabled)
```

All tests pass with zero external calls — the iTunes feed and storage layer are mocked at the module boundary.

---

## Module Breakdown

### `StorageService`

The single source of truth for all data. On `onModuleInit` it reads `storage.json` from disk (or creates a default one with Snapchat and YouTube pre-seeded). Every mutating operation (`addApp`, `removeApp`, `upsertReviews`, `setLastPolledAt`) immediately writes the updated state back to disk. This makes the service restart-safe with no external database.

Key design decisions:
- **Synchronous writes** (`fs.writeFileSync`) — keeps the write path simple and guarantees the file is flushed before the HTTP response is returned.
- **In-memory reads** — after the initial load, all reads (`getApps`, `getReviews`) operate on the in-memory `data` object, making reads very fast.
- **Upsert by ID** — `upsertReviews` only appends reviews whose ID is not already in the store, so polling the same app multiple times is idempotent.

### `FeedService`

Fetches and parses the iTunes customer reviews RSS feed. Uses Node's built-in `https` module directly — no third-party HTTP client.

- Fetches up to **5 pages** per app (configurable via `PAGES_TO_FETCH`).
- Stops early if a page returns no entries (the feed has fewer than 5 pages of reviews).
- Handles the iTunes quirk where a single-entry feed returns an object instead of an array.
- Filters out non-review entries (e.g. the metadata entry at the top of the feed that lacks `im:rating`).
- Follows HTTP 3xx redirects manually.

### `PollerService`

Orchestrates the full poll cycle: `FeedService.fetchReviews` → `ReviewsService.saveReviews` → `StorageService.setLastPolledAt`. The `@Cron(CronExpression.EVERY_30_MINUTES)` decorator on `scheduledPoll` runs automatically. Errors per-app are caught and logged without stopping other apps from being polled (`pollAll` uses `Promise.all`).

### `AppsService` / `AppsController`

Standard CRUD. `create` delegates validation to `CreateAppDto` (via NestJS `ValidationPipe`) and throws `ConflictException` if the app is already tracked. `remove` delegates to `StorageService.removeApp`, which also deletes all associated reviews.

### `ReviewsService` / `ReviewsController`

`findAll` delegates to `StorageService.getReviews` (which sorts by `submittedAt` descending). `findRecent` applies an in-memory time-window filter on top of that. `saveReviews` delegates to `StorageService.upsertReviews`.

---

## Design Decisions

### Why file-based storage instead of a database?

The spec explicitly allows it, and for a single-instance service with a moderate number of reviews it is the simplest correct solution. The JSON file is human-readable, easy to inspect during development, and trivially portable (copy the file to migrate data). If the review volume were to grow significantly, swapping `StorageService` for a database-backed implementation would require no changes to the rest of the codebase — all other services depend on the `StorageService` interface, not on `fs`.

### Why no HTTP client library?

The feed is a single HTTPS GET to a stable Apple endpoint. Node's built-in `https.get` handles it completely, including redirect following. Adding `axios` or `node-fetch` for one GET call would add a runtime dependency for no functional gain.

### Why `Promise.all` in `pollAll`?

Apps are independent — one app's feed being slow or unavailable should not block others. `Promise.all` polls all apps concurrently and errors are caught per-app in `pollApp`, so a failure for one app does not affect the others.

### Why 30-minute polling interval?

The iTunes RSS feed is cached on Apple's CDN and typically updates every 20–30 minutes. Polling more frequently would not yield fresher data and would waste outbound requests. The on-demand `POST /reviews/poll` endpoint lets users force a refresh at any time.

### Why `ValidationPipe` only on `POST /apps`?

`GET` endpoints take only optional query strings (appId, hours) which need no complex validation — the service layer handles defaults and coercion safely. The `POST /apps` body is the only untrusted structured input with real constraints (numeric-only ID), so `ValidationPipe` is scoped there.

---

## Deployment

### Render (recommended)

1. Push the repo to GitHub.
2. Go to [render.com](https://render.com) → **New Web Service** → connect the repo.
3. Set **Root Directory** to `backend`.
4. Set **Build Command** to `npm install && npm run build`.
5. Set **Start Command** to `npm start`.
6. Add environment variables:
   ```
   PORT=3001
   FRONTEND_URL=https://your-frontend.vercel.app
   DATA_DIR=/data
   ```
7. Add a **Disk** (Render's persistent storage) mounted at `/data` with at least 1 GB. This is critical — without a persistent disk, `storage.json` is lost on every redeploy.
8. Click **Create Web Service**.

> **Important:** Always add the persistent disk before the first deploy. If the service starts without `/data` mounted, it will write to the ephemeral filesystem and lose all data on restart.

### Environment variables in production

| Variable | Value |
|---|---|
| `PORT` | `10000` (Render's default, or set explicitly to `3001`) |
| `FRONTEND_URL` | Your Vercel frontend URL |
| `DATA_DIR` | `/data` (the mounted disk path) |
