# Runway Reviews — Frontend

A Next.js 15 app that displays iOS App Store reviews fetched by the backend service. Designed to match the visual identity of [runway.team](https://www.runway.team): light backgrounds, blue accents, clean sans-serif typography.

---

## What It Does

- **Dashboard** — shows all tracked apps, a 48-hour review count per app, and a global stat bar (total apps, new reviews, average rating).
- **Recent Reviews feed** — all reviews from the last 48 hours across every tracked app, shown newest-first on the home page.
- **App detail page** — full review history for a single app with overall stats (total count, average star rating, 48 h count).
- **Add / remove apps** — manage tracked apps without leaving the UI (modal form + trash button).
- **On-demand polling** — trigger a fresh fetch from the App Store RSS feed via the "Refresh All" / "Poll Now" button.

---

## Architecture

```
frontend/
├── app/                     # Next.js App Router
│   ├── layout.tsx           # Root layout (font, header, body bg)
│   ├── page.tsx             # Home — Server Component, fetches apps + recent reviews
│   ├── not-found.tsx        # Global 404 page
│   ├── actions.ts           # Server Actions (addApp, removeApp)
│   ├── api/
│   │   └── poll/route.ts    # Route Handler — proxies poll trigger to backend
│   └── apps/[appId]/
│       ├── page.tsx         # App detail — Server Component with Suspense streaming
│       └── not-found.tsx    # App-level 404
├── components/
│   ├── Header.tsx           # Site header (Server Component)
│   ├── StarRating.tsx       # 1–5 star display (Server Component)
│   ├── StatsBar.tsx         # 3-stat summary bar (Server Component)
│   ├── EmptyState.tsx       # Consistent empty-state card (Server Component)
│   ├── ReviewCard.tsx       # Single review card (Server Component)
│   ├── ReviewsList.tsx      # Grid of ReviewCards (Server Component)
│   ├── AppCard.tsx          # Single app card (Server Component + client island)
│   ├── AppsList.tsx         # Grid of AppCards (Server Component)
│   ├── AddAppModal.tsx      # Add-app modal form (Client Component)
│   ├── DeleteAppButton.tsx  # Trash button with confirm (Client Component)
│   └── PollButton.tsx       # Refresh trigger (Client Component)
├── lib/
│   ├── api.ts               # Server-side fetch helpers (calls NestJS backend)
│   └── utils.ts             # Date formatting utilities
└── types/
    └── index.ts             # Shared TypeScript interfaces
```

### Data flow

```
Browser
  └─▶ Next.js (server)
        ├─ Server Components fetch data directly from NestJS backend (server-to-server)
        ├─ Server Actions handle mutations (add/remove app) + revalidate cache
        └─ Route Handler (/api/poll) proxies poll trigger — called by PollButton client component
```

All data fetching in page/layout components happens **on the server**. The browser receives fully-rendered HTML for the initial load. Client Components (`AddAppModal`, `DeleteAppButton`, `PollButton`) are minimal JS islands for interactivity only.

---

## Next.js Patterns Used

| Pattern | Where | Reason |
|---|---|---|
| **Server Components** | `page.tsx`, `ReviewsList`, `AppCard`, etc. | Zero client-side JS for static display; data fetched server-side |
| **Server Actions** | `app/actions.ts` | `addApp` and `removeApp` mutations; automatically revalidate cache via `revalidatePath` |
| **Route Handler** | `app/api/poll/route.ts` | Poll trigger needs to be callable from a client component (`PollButton`) and also available as a public HTTP endpoint for external tooling (CI, webhooks) |
| **React Suspense / Streaming** | `app/apps/[appId]/page.tsx` | App shell renders immediately; reviews stream in independently, enabling a skeleton loading state |
| **`next/font`** | `app/layout.tsx` | Inter loaded with zero layout shift, no external font network request at runtime |

---

## Tech Stack & Rationale

| Technology | Version | Reason |
|---|---|---|
| **Next.js** | 15 | App Router, Server Components, Server Actions, streaming — all used here |
| **React** | 19 | `useActionState` for form state management (replaces deprecated `useFormState`) |
| **TypeScript** | 5 | Shared types with backend interfaces keep both sides in sync |
| **Tailwind CSS** | 3 | Utility-first, no runtime CSS-in-JS overhead; custom Runway color palette in config |

No additional UI libraries (no Radix, no shadcn/ui, no headlessui) — keeping it lean and framework-native.

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 20
- **npm** ≥ 10
- The **backend** running on `http://localhost:3001` (see `../backend/README.md`)

### Installation

```bash
cd frontend
npm install
```

### Environment

Create a `.env.local` file (not committed):

```bash
cp .env.example .env.local
```

The only variable needed:

```
BACKEND_URL=http://localhost:3001
```

This is a **server-only** variable (no `NEXT_PUBLIC_` prefix). The Next.js server uses it to talk to the NestJS backend. The browser never sees it.

### Development

```bash
# Start backend first (from ../backend):
npm run start:dev

# Then start the frontend:
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm start
```

### Type checking

```bash
npm run type-check
```

---

## Design Decisions

### Why no API routes as a pure BFF proxy layer?

In Next.js 15, Server Components can call the backend directly (server-to-server), eliminating the need for a Next.js API route acting purely as a proxy. This is faster (one fewer hop) and simpler. The only Route Handler that exists (`/api/poll`) does real work: it is called from a client component that needs a `fetch`-able URL, and it's useful as a public HTTP endpoint for external tools.

### Why Server Actions for add/remove instead of a Route Handler?

Server Actions integrate with React's transition model: `useActionState` tracks pending state, error state, and success state all in one hook. The action also calls `revalidatePath`, which invalidates the Next.js cache and causes the page to reflect the change immediately after the action resolves. A Route Handler would require a manual `router.refresh()` and extra client-side state management.

### Why Suspense streaming on the app detail page?

The app header (name, added date) and the reviews list are independent data requirements. By wrapping only the reviews in a `<Suspense>` boundary, the page shell (header, back button) renders immediately while reviews load asynchronously. The user sees meaningful content faster, especially for apps with many reviews.

### Why Tailwind CSS over a component library?

The brief asks for a design that follows runway.team's visual identity. A component library ships its own design opinions that need to be overridden, adding weight and complexity. Tailwind lets me define the exact color palette (`runway-bg`, `runway-orange`, etc.) in `tailwind.config.ts` and apply it uniformly. The result is a small, purpose-built design system with no runtime overhead.

### How it scales to "any number of apps"

- The home page fetches `GET /apps` (all apps) and `GET /reviews/recent` (all recent reviews) in a single `Promise.all`. Per-app stats are computed from those two responses — no N+1 queries.
- App cards link to `/apps/[appId]` where only that app's reviews are fetched.
- The backend's `StorageService` already supports per-app filtering, so adding 100 apps only adds one row to the apps list and scoped queries remain fast.
- For production scale, the per-app review lists could be paginated via a `?page=` query param on both the backend endpoint and the frontend page (already easy to add without architecture changes).

---

## API Reference

The frontend communicates with the following NestJS backend endpoints:

| Method | Path | Used in |
|---|---|---|
| `GET` | `/apps` | Home page, StatsBar |
| `GET` | `/apps/:appId` | App detail page header, generateMetadata |
| `POST` | `/apps` | `addAppAction` (Server Action) |
| `DELETE` | `/apps/:appId` | `removeAppAction` (Server Action) |
| `GET` | `/reviews/recent?hours=48` | Home page recent reviews feed |
| `GET` | `/reviews/recent?hours=48&appId=X` | App detail stats |
| `GET` | `/reviews?appId=X` | App detail full review list |
| `POST` | `/reviews/poll` | `/api/poll` Route Handler (all apps) |
| `POST` | `/reviews/poll/:appId` | `/api/poll` Route Handler (single app) |
