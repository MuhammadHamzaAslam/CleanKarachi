# Saaf Karachi — Frontend

Mobile-first web app for garbage reports, nearby clean-ups and heat warnings.
The architecture and screen plan is in [`saaf-karachi-frontend-plan.md`](./saaf-karachi-frontend-plan.md).

**Status:** FE-2 auth, FE-3 reports and FE-4 volunteer flow, matching backend phases SK-1 to SK-4.
Heat and places (FE-5) wait for the SK-5 endpoints, so `/heat` and the Home heat strip do not exist yet.

## Stack

| Need         | Choice                                                    |
| ------------ | --------------------------------------------------------- |
| Build        | Vite + React + TypeScript (strict)                        |
| Routing      | React Router                                              |
| Server state | TanStack Query                                            |
| Forms        | React Hook Form + Zod                                     |
| Styling      | Tailwind CSS v4 + CSS tokens (`src/styles/tokens.css`)    |
| Maps         | Leaflet + react-leaflet (loaded only when a map is shown) |
| Icons        | lucide-react                                              |
| Tests        | Vitest, Testing Library, Playwright                       |

## Requirements

- Node.js 22.14 or newer
- npm 10 or newer

## Setup

```bash
cd Frontend
cp .env.example .env
npm install
```

## Commands

```bash
npm run dev          # Vite dev server on http://localhost:5173
npm run typecheck    # strict TypeScript check
npm run lint         # ESLint, zero warnings allowed
npm run test         # Vitest unit tests
npm run build        # production build into dist/
npm run preview      # serve the production build
npm run e2e          # Playwright golden path, see below
npm run format       # Prettier write
```

## Environment

| Variable             | Default                        | Purpose                                                            |
| -------------------- | ------------------------------ | ------------------------------------------------------------------ |
| `VITE_API_BASE_URL`  | `http://localhost:4000/api/v1` | Backend API base URL                                               |
| `VITE_DEMO_CONTROLS` | `false`                        | Shows "Demo garmi" (F-HEAT-03); the backend needs `DEMO_MODE=true` |
| `VITE_FEATURE_P1`    | `true`                         | AI recyclables, duplicate suggestions, public map, admin places    |
| `VITE_FEATURE_P2`    | `false`                        | P2 staff and engagement features                                   |

Every `VITE_*` value is public in the browser bundle. Never put secrets (Gemini, Cloudinary, JWT keys) in `.env`.

The backend `CORS_ORIGINS` must include the frontend origin (`http://localhost:5173` in development).

## Screens

Visitors get a website with a top menu. Signed-in users get a dashboard with a sidebar for their role. Below 1024 px the sidebar becomes a menu button, and citizens also get a bottom bar.

| Route                   | Screen                                                        | Access    |
| ----------------------- | ------------------------------------------------------------- | --------- |
| `/`                     | Landing page, citizen dashboard or staff dashboard            | Everyone  |
| `/heat`                 | Heat level, advice, water and shade as list and map           | Everyone  |
| `/map`                  | Public map: garbage, water, shade                             | Everyone  |
| `/login`, `/register`   | Login and registration                                        | Guests    |
| `/report`               | Report garbage, with AI recyclables and duplicate suggestions | Citizen   |
| `/activity`             | My reports; `?tab=cleanups` for my clean-ups                  | Citizen   |
| `/activity/reports/:id` | Report progress and proof                                     | Reporter  |
| `/cleanups`             | Nearby jobs, list and map side by side                        | Citizen   |
| `/cleanups/:id`         | Job detail, claim and release                                 | Citizen   |
| `/cleanups/:id/done`    | Send proof                                                    | Volunteer |
| `/admin/places`         | List, add, edit, hide and delete places                       | Admin     |
| `/profile`              | Account, language, logout                                     | Logged in |

Supervisors and team heads see the dashboard, heat and map. Their own tools need backend endpoints that do not exist yet (P2).

## Run with the backend

1. Start the backend on port 4000. Its `.env` needs the MongoDB URI, both JWT secrets,
   `CORS_ORIGINS=http://localhost:5173` and the three Cloudinary keys.
2. Run `npm run dev` here and open http://localhost:5173.

Location and camera need HTTPS or `localhost`. To test on a phone, use an HTTPS tunnel.

`npm run e2e` runs a full report, claim and proof against that backend, and creates accounts and
reports. Point the backend at a throwaway database first. Install the browser once with
`npx playwright install chromium`.

## Folder layout

```text
Frontend/
  src/
    main.tsx                  entry: fonts, global CSS, App
    app/
      router.tsx              route table, screens load on demand
      providers.tsx           query cache, language, toasts, session
      guards/                 GuestOnly, RequireAuth, RequireRole
      layouts/                PublicShell for guests, dashboard with Sidebar, MobileNav
      screens/                Landing, dashboards, Activity, system states
    features/
      ai/                     recyclable suggestions
      auth/                   login, register, profile, session, token refresh
      heat/                   heat strip, water and shade
      map/                    public map
      places/                 admin places
      requests/               report form, my reports, report detail
      jobs/                   nearby, job detail, my clean-ups, mark done
    shared/
      api/                    client, envelope, errors, query keys, response parsing
      device/                 geolocation, photo compression, online state
      domain/                 enums and schemas from the backend plan, status badges
      i18n/                   en.ts, romanUr.ts
      map/                    Leaflet map and location picker
      ui/                     buttons, fields, sheets, photos, toasts, states
    styles/                   tokens.css, global.css
  tests/
    screens/                  screen tests against mocked endpoints (MSW)
    e2e/                      Playwright golden path
    msw/, support/, fixtures/
```

## Notes

- **Language:** Roman Urdu is the default, English is the toggle. Roman Urdu is left to right; the app never sets `dir="rtl"`.
- **API client:** `src/shared/api/client.ts` handles the envelope, `ApiError`, timeouts (15s normal, 60s upload, 20s AI), `FormData` uploads and the 401 handling. `features/auth` registers the token getter, the refresher and the handler that ends a session.
- **Retry:** GET retries twice on network and 5xx errors only. 4xx never retries. Mutations never retry.
- **Query keys:** all in `src/shared/api/queryKeys.ts`, because reports and jobs invalidate each other and features never import one another.
- **Session:** access tokens last 15 minutes. On a 401 the client refreshes once and repeats the request. Requests share one refresh and tabs take turns (`navigator.locks`), because the server ends a login whose refresh token arrives twice.
- **Location:** kept in memory only. Until a place is chosen, heat and map show the whole city.
- **Report retries:** a draft keeps one `clientRequestId`, so sending it again cannot create a second report.
- **Deploy:** static hosting with SPA rewrite (every path to `index.html`), `npm run build`, output `dist/`.
