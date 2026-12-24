# Saaf Karachi: Frontend Architecture aur Development Plan (v1)

**Event:** CodeStorm, Hack Day Karachi (Task 4 of 6: Clean and cool)
**Backend source of truth:** `saaf-karachi-backend-plan.md` (v3, Locked)
**Frontend:** React, TypeScript, Vite, mobile-first web app
**Status:** Plan. Section 2 ke contract gaps backend plan mein add hone ke baad "locked" hoga.

---

# 0. Kaise parhein

| Section | Kya milega |
|---|---|
| 1 | Backend vs hackathon outline ka audit |
| 2 | API contract gaps aur unke fixes (**sab se pehle yeh**) |
| 3 | Scope, platform aur stack |
| 4 | Architecture aur folder structure |
| 5 | Design system |
| 6 | Navigation, routes aur guards |
| 7 | Data layer: API client, types, cache, errors |
| 8 | P0 screens |
| 9 | P1 features |
| 10 | P2 screens |
| 11 | Cross-cutting: forms, location, photo, a11y, security |
| 12 | Testing |
| 13 | Development phases aur task prompts |
| 14 | Deploy, demo, traceability, Definition of Done |

Priority wahi hai jo backend mein hai: **P0** submit ke liye lazmi, **P1** demo booster, **P2** baad ka product.

---

# 1. Backend Audit

## 1.1 Verdict

**Backend plan hackathon outline se match karta hai. Frontend plan banana theek hai.**

Yeh audit sirf do documents (backend plan, execution prompts) aur task card par hai. Backend ka code maine nahi dekha.

| Task card | Backend coverage | Verdict |
|---|---|---|
| M1: Photo aur location se garbage report | `POST /requests`, F-REP-01 | Match |
| M2: Volunteer claim kare aur done mark kare | `/jobs/:id/claim`, `/release`, `/done`, F-VOL-01 se 03 | Match |
| M3: Heat warning, qareebi water aur shade | `GET /heat`, `GET /places/nearby`, F-HEAT-01, 02 | Match, lekin contract adhoora (CG-09, CG-10) |
| Bonus: Gemini recyclables pehchane | `POST /ai/recyclables`, F-AI-01 | Match, lekin contract adhoora (CG-12) |

## 1.2 Jo cheez achhi hai

- State machine saaf hai, har transition ka apna endpoint hai.
- Claim atomic hai, 24h expiry aur max 3 limit defined hai.
- Weather ya AI fail ho to core flow chalta hai.
- Ownership rules server par hain.

## 1.3 Jo cheez theek karni hai

- Endpoints ki list poori hai, lekin zyadatar **response shapes aur request bodies likhi hi nahi**. Frontend andaza lagayega to wiring tootegi.
- P2 mein do logic holes hain (CG-19, CG-22).
- P2 ka scope task card se bohot bada hai. Is plan mein P2 feature flag ke peeche hai aur submission ka hissa nahi.

## 1.4 Frontend ka rule

> Jis endpoint ka request aur response backend plan mein frozen nahi, uski screen route par expose nahi hogi.

Yeh backend ke scope rules A5.4 aur A5.5 ke mutabiq hai.

---

# 2. API Contract Gaps (Backend mein pehle add karein)

Neeche har fix ek **proposal** hai. Backend plan mein add karke dono taraf same rakhein. Backend mein already kuch aur bana ho to yahan ke types us ke mutabiq badlein.

## 2.1 P0 gaps

### CG-01: Auth response shape

`register` aur `login`:

```json
{ "success": true, "data": { "accessToken": "jwt", "user": { "id": "...", "name": "Ali", "email": "a@x.com", "role": "CITIZEN", "language": "roman-ur" } } }
```

`GET /auth/me` ka `data` sirf `user` object ho. Register body: `name`, `email`, `password`, `language?`. Password minimum 8 characters.

### CG-02: List aur nearby query params

```text
page=1&limit=20            (limit max 50)
lat=24.86&lng=67.00        (nearby ke liye lazmi)
radiusM=2000               (default 2000, max 10000)
```

`/jobs/nearby` aur `/places/nearby` dono same naam use karein. `/places/nearby` mein optional `type=WATER|SHADE`.

### CG-03: JobSummary shape

Job model mein description aur report photos nahi hain, is liye backend inhein linked request se join kare.

```json
{
  "id": "...", "status": "OPEN", "kind": "GARBAGE_REPORT", "category": "HOUSEHOLD", "priority": "MEDIUM",
  "description": "Gali ke corner par kachra", "address": "Block 13, Gulshan",
  "location": { "lng": 67.11, "lat": 24.93 }, "distanceM": 420,
  "photos": [{ "url": "https://..." }],
  "claimable": true, "claimedByMe": false, "claimExpiresAt": null,
  "createdAt": "2026-12-25T09:00:00Z"
}
```

Reporter ka naam, email ya id kabhi shamil na ho.

### CG-04: `GET /jobs/:id` ka "Scoped" matlab

- Har citizen `OPEN` garbage job dekh sake.
- Claim owner apni `CLAIMED` aur `DONE` job dekh sake.
- Baqi sab ke liye `404`.

### CG-05: Nearby list mein kya aaye

- `OPEN` jobs, aur woh `CLAIMED` jobs jinki claim expire ho chuki hai (F-VOL-04).
- `HAZARDOUS` job dikhe lekin `claimable: false` ke saath, taake log khatre se bachein.
- `PICKUP` jobs kabhi na aayen.

### CG-06: Request detail mein job aur proof

Request status claim ke waqt `SUBMITTED` hi rehta hai. Reporter ko progress aur proof dikhane ke liye:

```json
{
  "id": "...", "type": "GARBAGE_REPORT", "category": "HOUSEHOLD", "description": "...",
  "address": "...", "location": { "lng": 67.11, "lat": 24.93 },
  "status": "RESOLVED", "photos": [{ "url": "..." }], "recyclables": [],
  "rejectionReason": null, "createdAt": "...",
  "job": { "id": "...", "status": "DONE", "claimedAt": "...", "completedAt": "...", "afterPhotos": [{ "url": "..." }] }
}
```

`/requests/mine` ki har item mein kam se kam `id`, `category`, `status`, `job.status`, pehli photo aur `createdAt` ho.

### CG-07: Mark done body

`POST /jobs/:id/done` multipart, field `photos`, 1 se 3 images. Response: updated JobSummary.

### CG-08: Claim ke error codes

| Case | HTTP | Code |
|---|---|---|
| Kisi aur ne claim kar li | 409 | `JOB_ALREADY_CLAIMED` |
| Already 3 active claims | 409 | `CLAIM_LIMIT_REACHED` (naya) |
| Hazardous ya pickup | 409 | `JOB_NOT_CLAIMABLE` (naya) |
| Claim expire ho kar kisi aur ko chali gayi | 409 | `INVALID_TRANSITION` |

### CG-09: Heat simulate aur UNKNOWN

F-HEAT-03 mein simulate ka param defined nahi. Proposal:

```text
GET /heat?lat=..&lng=..&simulate=NORMAL|CAUTION|DANGER
```

- `DEMO_MODE=true` par hi asar ho, warna ignore ho aur `simulated: false` aaye.
- Provider fail par: `level: "UNKNOWN"`, `feelsLikeC: null`, `advice` mein general safety line, `places` phir bhi aayen.

### CG-10: Places mein location lazmi

Maujooda `/heat` example mein place ke coordinates nahi. Baghair inke na map marker ban sakta hai na "Raasta dekhein" button.

```json
{ "id": "...", "name": "Demo Water Point", "type": "WATER", "address": "...", "location": { "lng": 67.1, "lat": 24.9 }, "distanceM": 320, "isDemo": true }
```

`/heat` aur `/places/nearby` dono yahi shape dein.

### CG-11: Meri claimed jobs

`GET /jobs/claimed?status=CLAIMED|DONE&page=&limit=` JobSummary list de. `DONE` item mein `completedAt` aur `afterPhotos` bhi hon.

### CG-17: Media URLs

Har photo object mein client ke load karne layak `url` ho (signed ya public delivery URL). Sirf `publicId` kaafi nahi.

## 2.2 P1 gaps

### CG-12: Recyclables request aur save

- `POST /ai/recyclables` multipart, field `photo`, ek image. Report banne se pehle chal sake.
- `POST /requests` optional field `recyclables` (JSON string) accept kare, Zod se validate kare, max 20 items.
- Yeh client se aaya suggestion hai, is se koi status ya permission na badle.
- `material` ka enum backend freeze kare. UI unknown value ko "Other" dikhayega.

### CG-13: Duplicate suggestions

`GET /requests/duplicates?lat=&lng=&category=` max 5 items: `jobId`, `category`, `distanceM`, `createdAt`, `status`, `photoUrl?`.

### CG-14: Public map

`GET /map/public?lat=&lng=&radiusM=` data: `{ "points": [{ "id", "kind": "JOB"|"WATER"|"SHADE", "location", "status?", "category?", "name?", "isDemo?" }] }`.

### CG-15: Refresh aur logout

- Login response mein `refreshToken` bhi aaye.
- `POST /auth/refresh` body `{ "refreshToken" }`, response naya pair.
- `POST /auth/logout` body `{ "refreshToken" }`.

### CG-16: Admin places

List endpoint missing hai. `GET /admin/places?page=&limit=&type=` add karein. `PATCH` aur `DELETE` ka path `/admin/places/:id` likhein.

## 2.3 P2 gaps

| ID | Gap | Fix |
|---|---|---|
| CG-18 | Team banane ke liye Team Head chunna hai, user list endpoint nahi | `GET /admin/users?role=&status=` (Admin) |
| CG-19 | Request reject ho to uski `OPEN` job claimable reh jati hai | Reject par job `CANCELLED`; job `OPEN` na ho to `409` |
| CG-20 | `REWORK -> IN_PROGRESS` G3 table mein nahi | `POST /jobs/:id/start` se ho |
| CG-21 | Team completion ke "before aur after" ka body nahi | multipart `beforePhotos`, `afterPhotos` |
| CG-22 | Reopen ke baad linked request `RESOLVED` hi rehti hai | Reopen par request `SUBMITTED` ya `APPROVED` par wapas; G1 update |
| CG-23 | Assign, reject, rework, link ke bodies nahi | Section 10.9 |
| CG-24 | Comments, review, notifications, analytics, audit shapes nahi | Har phase ke shuru mein freeze |

## 2.4 Backend ko dene wala prompt

```text
Read saaf-karachi-backend-plan.md and section 2 of saaf-karachi-frontend-plan.md.
Do not write code yet. For CG-01 to CG-11 and CG-17, compare each proposal with the current plan and repository.
Report conflicts. After my approval, amend the backend plan (Part H and G) first, then implement with tests.
Do not add any endpoint or field outside the approved list.
```

---

# 3. Scope, Platform aur Stack

## 3.1 Platform decision

**Mobile-first web app (responsive), native app nahi.**

| Wajah | Detail |
|---|---|
| Demo aasaan | Ek URL, judges apne phone par khol sakte hain |
| Camera aur GPS | Browser mein file capture aur Geolocation available hain (HTTPS zaroori) |
| Staff console | P2 ke desktop screens usi codebase mein |
| Port | Vite `5173`, jo backend `CORS_ORIGINS` mein pehle se hai |

Backend `CORS_ORIGINS` mein `8081` bhi hai, jo Expo ka default port hai. Agar aap ne React Native socha tha to Section 7 ke types aur API layer waise hi chalenge, lekin UI layer dobara plan karni hogi.

## 3.2 In scope

- P0: auth, report, nearby jobs, claim, release, done, proof, heat warning, water aur shade points.
- P1: recyclables, refresh aur logout, duplicate suggestions, public map, admin places.
- P2: Section 10, feature flag ke peeche.

## 3.3 Out of scope

Chat, social feed, points ya leaderboard, payments, push notifications, offline submission queue, dark mode, SSR. Naya idea `docs/backlog.md` mein jaye.

## 3.4 Stack

| Zaroorat | Choice | Kyun |
|---|---|---|
| Build | Vite + React + TypeScript (strict) | Tez setup |
| Routing | React Router | Guards aur lazy routes |
| Server state | TanStack Query | Cache, retry, invalidation |
| Forms | React Hook Form + Zod | Backend ke Zod rules se match |
| Styling | Tailwind CSS + CSS variables | Tokens ek jagah |
| Maps | Leaflet + react-leaflet, OpenStreetMap tiles | API key nahi chahiye; attribution dikhana lazmi |
| Icons | lucide-react | Halka |
| Tests | Vitest, Testing Library, MSW, Playwright | Unit se E2E tak |

Global state library nahi chahiye: server data TanStack Query mein, session aur language do chhote React contexts mein.

Scaffold ke waqt latest stable versions lein aur lockfile commit karein. OpenStreetMap ke public tiles sirf halke demo use ke liye hain; bade use par tile provider badlein.

## 3.5 Environment

```env
VITE_API_BASE_URL=http://localhost:4000/api/v1
VITE_DEMO_CONTROLS=false
VITE_FEATURE_P1=false
VITE_FEATURE_P2=false
```

`VITE_` wali har value public hoti hai. Gemini, Cloudinary ya JWT key frontend mein kabhi nahi.

---

# 4. Architecture

## 4.1 Layers

```text
Screen (route)  ->  feature components  ->  feature hooks (TanStack Query)
                                               |
                                               v
                                        feature api functions
                                               |
                                               v
                                   shared apiClient (fetch wrapper) -> Backend /api/v1
```

## 4.2 Layer rules

1. Component mein `fetch` kabhi nahi.
2. `api.ts` sirf HTTP call aur Zod parse kare.
3. `hooks.ts` query keys, mutations aur invalidation rakhe.
4. Screen sirf compose kare aur loading, empty, error state chune.
5. Ek feature doosre feature ke andar ki file import na kare; sirf uska `index.ts`.
6. `shared/` kisi feature ko import na kare.
7. Business rules (heat level, eligibility, claim limit) client par dobara calculate na hon. Server ka jawab dikhayen.

## 4.3 Folder structure

```text
frontend/
  public/
    icons/
    manifest.webmanifest
  src/
    main.tsx
    app/
      App.tsx
      router.tsx
      providers.tsx
      guards/
        RequireAuth.tsx
        RequireRole.tsx
        GuestOnly.tsx
      layouts/
        PublicLayout.tsx
        CitizenLayout.tsx
        StaffLayout.tsx          (P1: places, P2: baqi)
    features/
      auth/
      requests/
      jobs/
      heat/
      places/
      ai/                        (P1)
      map/                       (P1)
      operations/                (P2)
      engagement/                (P2)
      insights/                  (P2)
    shared/
      api/
        client.ts
        errors.ts
        envelope.ts
        queryClient.ts
      ui/
      map/
        BaseMap.tsx
        LocationPicker.tsx
      device/
        useGeolocation.ts
        compressImage.ts
        directions.ts
      i18n/
        en.ts
        romanUr.ts
        useT.ts
      config/
        env.ts
        flags.ts
      utils/
        format.ts
    styles/
      tokens.css
      global.css
  tests/
    msw/
    e2e/
    fixtures/
```

## 4.4 Feature folder ka andaz

```text
features/jobs/
  api.ts
  schemas.ts
  hooks.ts
  keys.ts
  components/
    JobCard.tsx
    JobStatusBadge.tsx
    ClaimBar.tsx
    SafetySheet.tsx
  screens/
    NearbyJobsScreen.tsx
    JobDetailScreen.tsx
    MyCleanupsScreen.tsx
    MarkDoneScreen.tsx
  index.ts
```

Sirf zaroori file banayen. Khali placeholder file ya "coming soon" screen nahi.

## 4.5 State kahan rahe

| State | Jagah |
|---|---|
| Server data | TanStack Query cache |
| Session tokens aur user | `AuthProvider` + localStorage |
| Language | `LanguageProvider` + localStorage |
| Form values | React Hook Form |
| Report draft text | sessionStorage (photo nahi) |
| Filters aur tabs | URL search params |
| Last known location | Memory only |

---

# 5. Design System

## 5.1 Direction

Task card ki pehchan: raat ka navy, civic hara aur bijli wala peela. App dhoop mein, ek haath se, saste phone par chalegi. Is liye light background, gehra text, bade buttons.

Ek hi yaadgaar element: **Heat strip**, Home ke upar ek poori width ki patti jo level ke saath rang, icon aur alfaaz badalti hai. Baqi sab shaant rahe.

## 5.2 Color tokens

```css
:root {
  --navy: #14235c;        /* text, header */
  --green: #0b7a3e;       /* primary action, resolved */
  --yellow: #ffc629;      /* highlight, caution */
  --ice: #f0f5fc;         /* page background */
  --white: #ffffff;       /* surfaces */
  --muted: #4a557a;       /* secondary text */
  --line: #cfd9ec;        /* borders */
  --red: #b3261e;         /* danger, errors */
}
```

| Use | Background | Text |
|---|---|---|
| Primary button | green | white |
| Secondary button | white, navy border | navy |
| Heat NORMAL | green | white |
| Heat CAUTION | yellow | navy |
| Heat DANGER | red | white |
| Heat UNKNOWN | line | navy |

Yellow par white text kabhi nahi. Rang akela matlab na bataye; saath label aur icon ho.

## 5.3 Typography

| Role | Font | Size / weight |
|---|---|---|
| Screen title | Chakra Petch | 24px / 700 |
| Section title | Chakra Petch | 18px / 600 |
| Body | Atkinson Hyperlegible | 16px / 400 |
| Meta | Atkinson Hyperlegible | 14px / 400 |
| Heat temperature | Chakra Petch | 48px / 700 |

Fallback: `system-ui, sans-serif`. Input font 16px se chhota nahi, warna iOS zoom karta hai.

## 5.4 Spacing aur shape

- Scale: 4, 8, 12, 16, 24, 32.
- Screen padding 16px; content max width 640px (staff console 1200px).
- Touch target kam se kam 48px.
- Radius: button aur input 8px, card 12px, badge 999px.
- Shadow sirf bottom bar aur sheets par; cards par border.

## 5.5 Shared components

| Component | Props ka khulasa | Note |
|---|---|---|
| `Button` | variant, loading, disabled | Loading mein double tap band |
| `TextField`, `TextArea` | label, error, hint | Label hamesha visible |
| `ChipGroup` | options, value | Category aur filters |
| `Card` | as, onClick | Clickable ho to poora link |
| `Badge` | tone, icon, text | Status ke liye |
| `BottomNav` | items | Citizen layout |
| `Sheet` | open, title | Focus trap, Escape se band |
| `ConfirmSheet` | title, confirmLabel | `window.confirm` nahi |
| `Toast` | tone, message | `aria-live` |
| `Skeleton` | lines | Loading |
| `EmptyState` | title, action | Har list ke liye |
| `ErrorState` | message, onRetry | Har query ke liye |
| `OfflineBanner` | | `navigator.onLine` |
| `PhotoInput` | max, value | Camera, gallery, preview, remove |
| `LocationPicker` | value, onChange | GPS + map pin |
| `PhotoStrip` | photos | Tap par bada view |
| `DemoTag` | | `isDemo` places aur simulated heat |

## 5.6 Status labels

| Server value | English | Roman Urdu | Tone |
|---|---|---|---|
| Job `OPEN` | Needs a volunteer | Volunteer chahiye | yellow |
| Job `CLAIMED` | Being cleaned | Safai ho rahi hai | navy |
| Job `DONE` | Cleaned | Saaf ho gaya | green |
| Job `ASSIGNED` | Team assigned | Team lagayi gayi | navy |
| Job `ACCEPTED` | Team accepted | Team ne qabool kiya | navy |
| Job `IN_PROGRESS` | Team working | Team kaam par hai | navy |
| Job `AWAITING_VERIFICATION` | Being checked | Check ho raha hai | yellow |
| Job `REWORK` | Needs more work | Dobara kaam chahiye | red |
| Job `VERIFIED` | Verified clean | Tasdeeq shuda | green |
| Job `CANCELLED` | Closed | Band | line |
| Request `SUBMITTED` | Submitted | Jama ho gayi | yellow |
| Request `APPROVED` | Approved | Manzoor | navy |
| Request `REJECTED` | Rejected | Mustarad | red |
| Request `RESOLVED` | Resolved | Hal ho gaya | green |

Citizen ko ek hi badge dikhe: request `REJECTED` ya `RESOLVED` ho to woh, warna job status. Volunteer job jab `OPEN` ho to reporter ko "Volunteer chahiye" dikhe.

## 5.7 Copy rules

- Button bataye kya hoga: "Report bhejein", "Yeh kaam main karunga", "Saaf ho gaya, proof bhejein".
- Error bataye kya karna hai: "Location band hai. Map par pin lagayen."
- Default language Roman Urdu, toggle se English. Server ka `advice` aur `tip` jaisa aaye waisa dikhayen.

---

# 6. Navigation, Routes aur Guards

## 6.1 Citizen bottom nav

```text
[ Home ]   [ Clean-ups ]   [ (+) Report ]   [ Meri activity ]   [ Profile ]
```

## 6.2 Route table

| Route | Screen | Access | Priority |
|---|---|---|---|
| `/login` | S01 Login | Guest | P0 |
| `/register` | S02 Register | Guest | P0 |
| `/` | S03 Home | Public (actions par login) | P0 |
| `/heat` | S04 Heat aur places | Public | P0 |
| `/report` | S05 Report | Citizen | P0 |
| `/activity` | S06 Meri reports | Citizen | P0 |
| `/activity/reports/:id` | S07 Report detail aur proof | Citizen owner | P0 |
| `/cleanups` | S08 Nearby jobs | Citizen | P0 |
| `/cleanups/:id` | S09 Job detail | Citizen | P0 |
| `/activity?tab=cleanups` | S10 Meri clean-ups | Citizen | P0 |
| `/cleanups/:id/done` | S11 Mark done | Claim owner | P0 |
| `/profile` | S12 Profile | Any logged in | P0 |
| `*` | S13 Not found | Public | P0 |
| `/map` | Public map | Public | P1 |
| `/admin/places` | Places manage | Admin | P1 |
| `/staff/...`, `/team/...`, `/admin/...` | Section 10 | Staff | P2 |

## 6.3 Guards

| Guard | Behaviour |
|---|---|
| `GuestOnly` | Logged in ho to role home par |
| `RequireAuth` | Token nahi to `/login?next=<path>` |
| `RequireRole` | Ghalat role par "Yeh page aap ke account ke liye nahi" |

- `next` sirf internal path ho (`/` se shuru, `//` se nahi).
- Guard sirf UX hai. Asal permission backend check karta hai.

## 6.4 Role ke hisaab se home

| Role | P0 aur P1 | P2 |
|---|---|---|
| `CITIZEN` | `/` | `/` |
| `ADMIN` | P1 on ho to `/admin/places`, warna `/profile` | `/admin` |
| `SUPERVISOR` | `/profile` | `/staff/requests` |
| `TEAM_HEAD` | `/profile` | `/team/jobs` |

Staff account ko report ya claim buttons nahi dikhenge, kyun ke permission matrix mein allowed nahi.

---

# 7. Data Layer

## 7.1 Envelope types

```ts
export type Meta = { page: number; limit: number; hasMore: boolean };
export type ApiOk<T> = { success: true; data: T; meta?: Meta };
export type ApiFail = {
  success: false;
  error: { code: string; message: string; details?: unknown[] };
};
```

## 7.2 Domain types

```ts
export type Role = 'CITIZEN' | 'TEAM_HEAD' | 'SUPERVISOR' | 'ADMIN';
export type Language = 'en' | 'roman-ur';
export type Category =
  | 'HOUSEHOLD' | 'CONSTRUCTION' | 'ORGANIC' | 'RECYCLABLE' | 'HAZARDOUS' | 'OTHER';
export type RequestStatus = 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'RESOLVED';
export type JobStatus =
  | 'OPEN' | 'CLAIMED' | 'DONE' | 'ASSIGNED' | 'ACCEPTED' | 'IN_PROGRESS'
  | 'AWAITING_VERIFICATION' | 'REWORK' | 'VERIFIED' | 'CANCELLED';
export type HeatLevel = 'NORMAL' | 'CAUTION' | 'DANGER' | 'UNKNOWN';
export type LatLng = { lat: number; lng: number };
export type Photo = { url: string };

export type User = { id: string; name: string; email: string; role: Role; language: Language };

export type JobSummary = {
  id: string; status: JobStatus; kind: 'GARBAGE_REPORT' | 'PICKUP';
  category: Category; priority: 'LOW' | 'MEDIUM' | 'HIGH';
  description: string; address?: string; location: LatLng; distanceM?: number;
  photos: Photo[]; afterPhotos?: Photo[];
  claimable: boolean; claimedByMe: boolean;
  claimExpiresAt: string | null; completedAt?: string; createdAt: string;
};

export type Place = {
  id: string; name: string; type: 'WATER' | 'SHADE'; address?: string;
  location: LatLng; distanceM: number; isDemo: boolean;
};

export type Heat = {
  level: HeatLevel; feelsLikeC: number | null; simulated: boolean;
  advice: string[]; places: Place[];
};
```

`RequestDetail` CG-06 se banega. Types `z.infer` se nikalen taake schema aur type alag na hon.

## 7.3 API client ki zimmedari

1. Base URL `env.ts` se.
2. `Authorization: Bearer` add kare.
3. JSON aur `FormData` dono; `FormData` par `Content-Type` khud set na kare.
4. Timeout `AbortController` se: normal 15s, upload 60s, AI 20s.
5. Envelope parse kare; fail par `ApiError(status, code, message, details)` throw kare.
6. Network fail par `ApiError(0, 'NETWORK')`, timeout par `ApiError(0, 'TIMEOUT')`.
7. `401` par session saaf kare (P1 mein pehle ek refresh try).

```ts
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details: unknown[] = [],
  ) { super(message); }
}
```

## 7.4 GeoJSON order

Backend `[lng, lat]` store karta hai; form fields `lat`, `lng` alag jate hain. Frontend hamesha `{ lat, lng }` object use kare. Array order sirf schema layer mein convert ho. Leaflet `[lat, lng]` leta hai.

## 7.5 Query keys

```ts
auth.me            ['auth','me']
requests.mine      ['requests','mine']
requests.detail    ['requests','detail', id]
jobs.nearby        ['jobs','nearby', { lat, lng, radiusM }]
jobs.claimed       ['jobs','claimed', status]
jobs.detail        ['jobs','detail', id]
heat               ['heat', { lat, lng, simulate }]
```

Key mein lat, lng 4 decimals tak round karein taake GPS jitter se bar bar fetch na ho.

## 7.6 Cache aur refresh

| Data | staleTime | Refetch |
|---|---|---|
| Me | 5 min | App start |
| Heat | 10 min (backend cache ke barabar) | Manual refresh, focus |
| Nearby jobs | 30 s | Focus, manual refresh |
| Claimed jobs | 30 s | Focus |
| My requests aur detail | 30 s | Focus; open detail par har 30 s jab tak final na ho |

Realtime ya socket backend mein nahi, is liye UI "live" ka daawa na kare.

## 7.7 Mutation invalidation

| Mutation | Invalidate |
|---|---|
| Create report | `requests.mine`, `jobs.nearby` |
| Claim | `jobs.nearby`, `jobs.claimed`, `jobs.detail` |
| Release | Same |
| Done | Same, plus `requests.*` |
| Login, logout | Poora cache clear |

Claim, release aur done par **optimistic update nahi**. Server jeet ya haar batata hai.

## 7.8 Retry policy

- GET: network aur 5xx par max 2 retry.
- 4xx par retry nahi.
- Mutations auto retry nahi. User "Dobara bhejein" dabaye.

## 7.9 Error mapping

| Code | UI kya kare | Message (Roman Urdu) |
|---|---|---|
| `VALIDATION_ERROR` | Field errors | Nishan wali fields theek karein |
| `INVALID_CREDENTIALS` | Form ke upar | Email ya password ghalat hai |
| `UNAUTHENTICATED` | Login par | Dobara login karein |
| `FORBIDDEN` | Forbidden state | Aap ko iski ijazat nahi |
| `NOT_FOUND` | Not found state | Yeh cheez nahi mili |
| `EMAIL_TAKEN` | Email field | Is email par account hai. Login karein |
| `JOB_ALREADY_CLAIMED` | Refetch, list ka button | Kisi aur ne le liya. Doosra kaam dekhein |
| `CLAIM_LIMIT_REACHED` | Meri clean-ups ka link | Pehle apne 3 kaam mein se ek poora karein |
| `JOB_NOT_CLAIMABLE` | Button hatayen | Yeh kaam volunteers ke liye nahi |
| `INVALID_TRANSITION` | Refetch | Is kaam ki halat badal chuki hai |
| `ASSIGNMENT_CONFLICT` | Eligible teams refetch | Team ab available nahi |
| `FILE_TOO_LARGE` | Photo field | Photo 5 MB se chhoti honi chahiye |
| `UNSUPPORTED_MEDIA` | Photo field | Sirf JPG, PNG ya WebP |
| `RATE_LIMITED` | Button thori dair band | Thora intezar karke dobara karein |
| `AI_UNAVAILABLE` | AI card only | AI abhi nahi chal raha. Report phir bhi bhej sakte hain |
| `INTERNAL_ERROR` | Error state + retry | Server mein masla hai. Dobara koshish karein |
| `NETWORK`, `TIMEOUT` | Error state + retry | Internet check karein |

---

# 8. P0 Screens

Har screen ke saath: maqsad, layout, API, states aur acceptance.

## S01: Login (`/login`)

**Maqsad:** Account mein dakhil hona. **Feature:** F-AUTH-02.

```text
Saaf Karachi
[ Email                    ]
[ Password        (dikhao) ]
[        Login karein      ]
Naya account banayen
Login ke baghair garmi ka haal dekhein
```

| Field | Rule |
|---|---|
| email | required, valid email, trim, lowercase |
| password | required |

**API:** `POST /auth/login`, phir session save.

| State | UI |
|---|---|
| Submitting | Button loading, fields band |
| Wrong credentials | Ek hi general error; yeh na batayen ke email ghalat tha ya password |
| Rate limited | Wait message |
| Network | Retry message, typed values mehfooz |

**Acceptance**
- [ ] Sahi login par `next` ya role home.
- [ ] Password manager autofill chale (`autocomplete` set).
- [ ] Keyboard se poora form chale.

## S02: Register (`/register`)

**Maqsad:** Citizen account. **Feature:** F-AUTH-01.

| Field | Rule |
|---|---|
| name | 2 se 80 |
| email | valid |
| password | kam se kam 8 |
| language | Roman Urdu (default) ya English |

- Role field **nahi** hai aur body mein `role` kabhi na jaye.
- `EMAIL_TAKEN` email field ke neeche, login link ke saath.

**API:** `POST /auth/register`, success par seedha logged in (CG-01).

**Acceptance**
- [ ] Request body mein sirf `name`, `email`, `password`, `language`.
- [ ] Duplicate email par form khali na ho.

## S03: Home (`/`)

**Maqsad:** Ek nazar mein garmi ka haal aur do main kaam.

```text
+--------------------------------------+
| DANGER   Mehsoos 43°C     [Simulated]|
| Paani piyen. Qareebi points dekhein >|
+--------------------------------------+
| [ Kachra report karein            ]  |
| [ Qareebi safai mein madad karein ]  |
|                                      |
| Qareebi paani aur saaya              |
|  Water point          320 m          |
|  Shade point          510 m          |
|  Sab dekhein                         |
|                                      |
| Meri latest report      [status]     |
+--------------------------------------+
```

**API:** `GET /heat` (location ke baad), `GET /requests/mine?limit=1` (citizen).

| Case | UI |
|---|---|
| Location abhi nahi poochi | Heat strip jagah "Location on karke garmi ka haal dekhein" button |
| Location denied | "Map par area chunein" jo `/heat` kholta hai |
| Heat loading | Skeleton strip, buttons foran usable |
| Heat error | "Garmi ka data nahi aaya" + retry; baqi screen chale |
| `UNKNOWN` | Neutral strip, places phir bhi |
| Guest | Report aur madad buttons login par le jayen |

Location permission page load par khud se na maangen; user ke tap par. Agar permission pehle se granted ho to seedha use karein.

**Acceptance**
- [ ] Heat fail hone par bhi report button chale.
- [ ] Simulated data par tag lazmi.

## S04: Heat aur places (`/heat`)

**Maqsad:** Warning aur qareebi water aur shade. **Features:** F-HEAT-01, 02, 03. **Task card M3.**

```text
[ Heat strip: level, feels like ]
Kya karein
  - advice line 1
  - advice line 2
[ Sab ] [ Paani ] [ Saaya ]      radius: 2 km v
[ ------------- map ------------- ]
Place name            320 m  [Demo]
address
[ Raasta dekhein ]
```

**API:** `GET /heat?lat&lng` pehli load. Filter ya radius badle to `GET /places/nearby?lat&lng&radiusM&type`.

**Behaviour**
- List server ke distance order mein; client dobara sort na kare.
- Marker tap se list item highlight ho, aur ulta.
- Map na load ho to list phir bhi poori kaam kare.
- "Raasta dekhein": `https://www.google.com/maps/dir/?api=1&destination=lat,lng` naye tab mein.
- Level client par calculate na ho.
- Neeche line: "Yeh demo thresholds hain, medical mashwara nahi."

**Demo controls (F-HEAT-03):** sirf `VITE_DEMO_CONTROLS=true` par ek chhota "Simulate" selector: Live, Normal, Caution, Danger. Selection URL param mein. Response `simulated: true` ho tabhi tag dikhe.

| State | UI |
|---|---|
| Empty places | "Is radius mein koi point nahi" + "10 km tak dhoondein" |
| `DANGER` | Red strip, advice sab se upar |
| `UNKNOWN` | "Mausam ka data available nahi" |
| Location denied | `LocationPicker` se area chunein |

**Acceptance**
- [ ] Chaaron levels ka UI test.
- [ ] `isDemo` place par Demo tag.
- [ ] Location denied par bhi feature usable.

## S05: Report (`/report`)

**Maqsad:** Photo aur location ke saath garbage report. **Feature:** F-REP-01. **Task card M1.**

Ek hi scroll wali screen, wizard nahi.

```text
Photo (1 se 3)
[ + Camera / Gallery ] [thumb x] [thumb x]

Kahan hai?
[ Meri location lein ]     accuracy ±18 m
[ ---- map with draggable pin ---- ]
Address ya nishani (optional)

Kis qisam ka kachra?
[Ghar][Construction][Organic][Recyclable][Khatarnak][Other]

Tafseel
[                                 ]  0/500

[          Report bhejein         ]
```

| Field | API field | Rule |
|---|---|---|
| Photos | `photos` | 1 se 3, JPEG/PNG/WebP, max 5 MB each |
| Location | `lat`, `lng` | required, user confirmed |
| Address | `address` | optional |
| Category | `category` | required, enum |
| Description | `description` | required, max 500 |
| Hidden | `type` | `GARBAGE_REPORT` |
| Hidden | `clientRequestId` | UUID |

Backend acceptance "Photo, location, description" kehta hai, is liye description required rakhi hai.

**Idempotency**
- Draft shuru hote hi `clientRequestId` banayen (`crypto.randomUUID()`).
- Network ya timeout ke baad retry mein **wahi** id.
- Success ke baad naya.

**Submit flow**
1. Zod validation; pehli ghalat field par focus.
2. `FormData` banayen.
3. Button "Bhej rahe hain..." aur disabled.
4. Success par `/activity/reports/:requestId`, toast "Report bhej di gayi".

**Hazardous chunne par:** warning: "Isay haath na lagayen. Volunteers yeh kaam claim nahi kar sakte." P0 mein yeh bhi likhen ke municipal team flow abhi available nahi, taake user jhooti umeed na rakhe.

| Failure | UI |
|---|---|
| Upload fail | Sab values aur photos mehfooz, retry |
| 413 ya 415 | Photo ke neeche error |
| Location denied | Pin khud lagayen; map Karachi center par khule, pin user ke tap tak set na ho |
| GPS accuracy 100 m se zyada | "Pin ko sahi jagah le jayen" |
| Offline | Submit band, offline banner |
| Page chhorne ki koshish | Filled form par confirm sheet |

**Acceptance**
- [ ] Do bar tap se ek hi request.
- [ ] Baghair photo ya location submit na ho.
- [ ] Phone camera se asal report kamyab.

## S06: Meri reports (`/activity`)

**Feature:** F-REP-03. **API:** `GET /requests/mine?page&limit`.

```text
[ Meri reports ] [ Meri clean-ups ]
[thumb] Household            [Volunteer chahiye]
        Block 13 · 2 ghante pehle
```

- "Aur dikhayen" button jab `meta.hasMore` true ho.
- Empty: "Abhi koi report nahi" + "Kachra report karein".
- Poora card link ho.

**Acceptance**
- [ ] Pagination duplicate item na laye.
- [ ] Status Section 5.6 ke mutabiq.

## S07: Report detail aur proof (`/activity/reports/:id`)

**Features:** F-REP-03, demo step 5. **API:** `GET /requests/:id` (CG-06).

```text
[status badge]
[ report photos ]
Category, description, address
[ small map ]

Progress
  Report jama hui        9:00
  Volunteer ne liya      9:40
  Saaf ho gaya          10:30

Proof
[ before ]  [ after ]
```

- Progress sirf maujood timestamps se banayen: `createdAt`, `job.claimedAt`, `job.completedAt`.
- Claim release ho jaye to woh step ghayab ho.
- Volunteer ka naam na dikhayen.
- `404` par generic not found.
- `REJECTED` ho to `rejectionReason`.
- Poora history timeline P2 hai.

**Acceptance**
- [ ] Doosra user URL khole to not found.
- [ ] Done ke baad after photo aur "Hal ho gaya" dikhe.

## S08: Nearby jobs (`/cleanups`)

**Feature:** F-REP-02. **API:** `GET /jobs/nearby?lat&lng&radiusM&page&limit`.

```text
Qareebi safai                radius: 2 km v
[ List ] [ Map ]
[photo] Household   420 m
        Gali ke corner par kachra
[photo] Khatarnak   800 m   [Volunteers ke liye nahi]
```

| State | UI |
|---|---|
| Location chahiye | "Qareebi kaam dekhne ke liye location on karein" + map picker |
| Loading | 3 skeleton cards |
| Empty | "Aas paas koi open kaam nahi" + radius barhayen ya report karein |
| Error | Retry |

**Acceptance**
- [ ] Radius 10 km se zyada select na ho.
- [ ] Koi private reporter info render na ho.

## S09: Job detail (`/cleanups/:id`)

**Features:** F-VOL-01, 02. **Task card M2.**

```text
[ photos ]
[status]  Household  ·  420 m
Description
Address
[ map ]   [ Raasta dekhein ]
-------- sticky bottom -----------
[   Yeh kaam main karunga        ]
```

**Bottom bar ka logic**

| Condition | Bottom bar |
|---|---|
| `OPEN` ya expired claim, `claimable` | "Yeh kaam main karunga" |
| `claimable: false` aur `HAZARDOUS` | Warning, button nahi |
| `CLAIMED` aur `claimedByMe` | "Saaf ho gaya" aur "Chhor dein", expiry time |
| `CLAIMED` aur kisi aur ki | "Koi aur yeh kaam kar raha hai" |
| `DONE` aur `claimedByMe` | After photos, "Mukammal" |

**Claim flow**
1. Button tap.
2. Safety sheet: "Gloves pehnein. Sharp ya khatarnak cheez na chhuein. Bachon ko door rakhein."
3. "Samajh gaya, claim karein" par `POST /jobs/:id/claim`.
4. Success: bottom bar badle, toast "Kaam aap ke naam ho gaya. 24 ghante hain."

**Release flow:** confirm sheet, phir `POST /jobs/:id/release`, phir list par wapas.

**Errors:** Section 7.9. `JOB_ALREADY_CLAIMED` par detail refetch karein; `404` aaye to "Yeh kaam ab available nahi" aur list ka link.

**Acceptance**
- [ ] Do devices par claim: ek success, doosre par saaf message.
- [ ] Safety note ke baghair claim na ho.
- [ ] Buttons server state se banein, local guess se nahi.

## S10: Meri clean-ups (`/activity?tab=cleanups`)

**API:** `GET /jobs/claimed?status=CLAIMED` aur `status=DONE` (CG-11).

- "Active (n/3)" section: expiry "18 ghante baqi", button "Proof bhejein".
- "Mukammal" section: after photo thumbnail.
- Count server list se; limit enforce backend kare.
- Empty: "Qareebi kaam dekhein".

**Acceptance**
- [ ] Expired claim refetch ke baad active mein na rahe.

## S11: Mark done (`/cleanups/:id/done`)

**Feature:** F-VOL-03. **API:** `POST /jobs/:id/done` (CG-07).

```text
Pehle
[ before photo ]
Ab (after photo lazmi)
[ + Camera ]  [thumb x]
[   Saaf ho gaya, proof bhejein  ]
```

- 1 se 3 photos, wahi compression.
- Success: `/cleanups/:id` par "Shukriya! Proof bhej diya gaya."
- Fail: photos mehfooz, retry. Retry par `INVALID_TRANSITION` aaye to detail refetch; agar job `DONE` aur `claimedByMe` hai to success dikhayen.
- Claim apni nahi to screen detail par redirect kare.

**Acceptance**
- [ ] Baghair after photo button disabled aur wajah likhi ho.
- [ ] Reporter ke account par proof dikhe.

## S12: Profile (`/profile`)

- Name, email, role (read only). Backend mein profile edit endpoint nahi, is liye edit button nahi.
- Language toggle (device par save).
- Logout: P0 mein local session clear; P1 mein `POST /auth/logout` bhi.
- Staff ke liye P2 se pehle: "Staff tools is version mein available nahi."

## S13: System states

| State | Kab |
|---|---|
| Not found | Ghalat route ya `404` |
| Forbidden | Role mismatch |
| Offline banner | Network gaya |
| App error boundary | Render crash; "Dobara load karein" |
| Session expired | Login par `next` ke saath |

---

# 9. P1 Features

P1 tabhi shuru ho jab P0 golden path deployed URL par pass ho. Flag: `VITE_FEATURE_P1`.

## 9.1 Recyclable detection (F-AI-01, task bonus)

**Jagah:** S05 mein photos ke neeche.

```text
[ Recycle ho sakne wali cheezein pehchanein ]
AI suggestion
  Bottle   Plastic   Recycle ho sakti hai
  Tip: Dho kar alag rakhein
```

- Automatic nahi; user button dabaye.
- Pehli photo jati hai (`POST /ai/recyclables`); multiple photos hon to user chune.
- Card par hamesha "AI suggestion" label.
- `recyclable: false` wali item bhi saaf label ke saath.
- Empty items: "Koi recyclable cheez pehchani nahi gayi."
- Photo badle to purana result hata dein.
- Loading ke dauran "Report bhejein" chalta rahe.
- `AI_UNAVAILABLE`, `RATE_LIMITED`, timeout: sirf is card mein message.
- Result report ke saath `recyclables` field mein jaye (CG-12), aur S07 par dikhe.

**Acceptance**
- [ ] AI band ho to report poori tarah chale.
- [ ] Ghalat response shape crash na kare (Zod fail = AI unavailable).

## 9.2 Duplicate suggestions (F-REP-07)

- Location aur category set hone par `GET /requests/duplicates` (500 ms debounce).
- Card: "Qareeb mein aisi report pehle se ho sakti hai" + max 5 items.
- Do actions: "Woh kaam dekhein" (`/cleanups/:jobId`) ya "Meri report alag hai".
- Submit kabhi block na ho. Auto merge nahi.
- Endpoint fail ho to chupchaap chhor dein.

## 9.3 Refresh aur logout (F-AUTH-03)

- `401` par ek hi shared refresh promise (single flight); baqi requests us ka intezar karein.
- Kamyab ho to original request ek bar retry.
- Fail ho to session clear aur login.
- Refresh aur login endpoints par yeh interceptor na chale.
- Purana refresh token dobara use na ho, warna backend session revoke karega. Tabs ke darmiyan `navigator.locks` use karein aur `storage` event se naya token parhein.
- Logout: server call, phir har haal mein local clear.

**Security note:** localStorage token XSS se chura ja sakta hai. Hackathon ke liye qabool hai; production mein `httpOnly` cookie par jayen, jo backend contract change hai.

## 9.4 Public map (`/map`, F-MAP-02)

- `GET /map/public` (CG-14).
- Layers toggle: Kachra, Paani, Saaya.
- Popup: category ya name, status, "Raasta dekhein". Logged in citizen ko kachra point par "Kaam dekhein".
- Reporter ya volunteer ki koi info nahi.
- Zyada points par client clustering sirf zaroorat par.
- Map ke neeche list view (keyboard aur screen reader ke liye).

## 9.5 Admin places (`/admin/places`, F-HEAT-04)

| Action | API |
|---|---|
| List, filter by type | `GET /admin/places` (CG-16) |
| Add | `POST /admin/places` |
| Edit, activate | `PATCH /admin/places/:id` |
| Delete | `DELETE /admin/places/:id` |

Form: `name` (required), `type` (WATER, SHADE, GARBAGE_POINT, DUSTBIN), location picker, `address`, `isActive`, `isDemo`.

- Delete se pehle confirm sheet.
- Save ke baad places aur heat cache invalidate.
- CG-16 na bane to yeh screen ship na karein.

## 9.6 OpenAPI (F-DOC-01)

Backend OpenAPI publish kare to `openapi-typescript` se types generate karein aur hand-written types se compare karein. CI mein drift fail ho.

---

# 10. P2 Screens

**Rule:** P0 aur P1 complete hone ke baad. Har sub-phase se pehle us ka contract freeze ho. Flag `VITE_FEATURE_P2`. Flag off ho to routes register hi na hon.

## 10.1 Account (F-AUTH-04, 05)

| Route | Screen | API |
|---|---|---|
| `/forgot-password` | Email form; hamesha same success message | `POST /auth/forgot-password` |
| `/reset-password?token=` | Naya password | `POST /auth/reset-password` |
| `/activate?token=` | Staff invite accept | `POST /auth/activate` |
| `/admin/invite` | Name, email, role | `POST /admin/users/invite` |

Token URL se parh kar `history.replaceState` se hata dein. Expired token par saaf message.

## 10.2 Staff layout

- Desktop: left sidebar. Mobile: drawer.
- Nav sirf role ki allowed items dikhaye.

| Nav | Supervisor | Admin |
|---|---|---|
| Requests | Yes | Yes |
| Jobs | Yes | Yes |
| Teams, vehicles, zones | Read | Full |
| Places | No | Yes |
| Invite | No | Yes |
| Map, hotspots, analytics, audit | Yes | Yes |
| Hotspot recalculate | No | Yes |

## 10.3 Request review (F-OPS-01, 02)

| Route | Content | API |
|---|---|---|
| `/staff/requests` | Table: photo, category, status, date | `GET /admin/requests` |
| `/staff/requests/:id` | Detail, approve, reject, link | `GET /admin/requests/:id` |

- Reject par reason lazmi.
- Link: `OPEN` jobs mein se target chunein; confirm mein likhen "Purani khali job band ho jayegi."
- CG-19 ke baghair reject button ship na karein.

## 10.4 Jobs aur assignment (F-OPS-06, 09)

| Route | Content | API |
|---|---|---|
| `/staff/jobs` | Status filter table | `GET /admin/jobs` |
| `/staff/jobs/:id` | Detail, actions, history | `GET /jobs/:id`, `/history` |
| Assign panel | Eligible aur excluded teams, reasons | `GET /jobs/:id/eligible-teams` |

**Actions matrix**

| Job status | Staff action | Endpoint |
|---|---|---|
| `OPEN` | Assign | `/assign` |
| `ASSIGNED` | Unassign, reassign (unassign phir assign) | `/unassign`, `/assign` |
| `AWAITING_VERIFICATION` | Verify, Rework (reason) | `/verify`, `/rework` |
| `DONE` | Reopen (reason) | `/reopen` |
| Baqi | Sirf dekhna | |

- Excluded team disabled ho aur wajah likhi ho.
- Ranking server ke order mein dikhayen.
- AI explanation (`GET /admin/jobs/:id/recommendations`) alag "AI explanation" box mein.
- Verify screen par before aur after side by side.

## 10.5 Team Head (F-OPS-07, 08, 10)

| Route | Content | API |
|---|---|---|
| `/team/jobs` | Team ki jobs, availability toggle | `GET /team/jobs`, `GET /team/me`, `PATCH /team/me/availability` |
| `/team/jobs/:id` | Detail aur next action | `GET /jobs/:id` |

| Status | Button | Endpoint |
|---|---|---|
| `ASSIGNED` | Kaam qabool karein | `/accept` |
| `ACCEPTED` | Kaam shuru karein | `/start` |
| `IN_PROGRESS` | Proof bhejein (before + after) | `/complete` |
| `AWAITING_VERIFICATION` | Intezar, button nahi | |
| `REWORK` | Reason dikhayen, dobara shuru karein | `/start` |

- Verify button Team Head ko kabhi nahi.
- Availability mein user sirf `OFF_DUTY` aur `AVAILABLE` chune; `BUSY` system ka.
- Duty location: toggle "Duty par location share karein", saaf permission text. Sirf app khuli ho aur duty par ho, `PUT /team/me/location` har 60 s. Off duty par watcher band.

## 10.6 Teams, vehicles, zones (F-OPS-03, 04, 05)

| Route | Fields | API |
|---|---|---|
| `/admin/teams` | name, head, zone, active; vehicle assign | `/admin/teams`, `PUT /admin/teams/:id/vehicle` |
| `/admin/vehicles` | registrationNo, type, capacityKg, status | `/admin/vehicles` |
| `/admin/zones` | name, polygon, active | `/admin/zones` |

- Head selector ko CG-18 chahiye.
- Zone editor: map par points tap karke polygon; kam se kam 3 points; ring band karke bhejein. Server validation error map ke neeche dikhayen.
- Delete endpoint nahi, sirf deactivate.
- Supervisor ko read only; write buttons render na hon.

## 10.7 Citizen engagement (F-REP-04, 05, 06, 08, F-INT-03)

| Feature | UI | API |
|---|---|---|
| Pickup request | `/report` mein type toggle | `POST /requests` with `type=PICKUP` |
| Comments | S07 ke neeche, max 500 | `GET, POST /requests/:id/comments` |
| Review | Complete hone par 1 se 5, ek baar | `POST /requests/:id/review` |
| Timeline | S07 progress ko server history se | `GET /requests/:id/history` |
| Notifications | Header bell aur `/notifications` | `GET /notifications`, `POST /:id/read` |

- Pickup UI mein saaf likhen ke sirf municipal team karegi.
- Review "already submitted" par form hata dein (backend response mein review field chahiye).
- Notifications polling 60 s, sirf tab visible ho. Push nahi.
- `entityRef` se sirf known internal routes par navigate.

## 10.8 Intelligence aur AI (F-AI-02 se 06, F-INT-01, 02, 04, 05, F-MAP-01, 03)

| Feature | UI | Guard rail |
|---|---|---|
| Category suggest | S05 "Category suggest karein" | User confirm kare |
| Complaint draft | S05 description ke paas | Editable; auto submit nahi |
| Duplicate similarity | Duplicate card par score | Sirf suggestion |
| Hotspots | `/staff/hotspots` map + list, severity | Heuristic likhen |
| Hotspot recalculate | Admin button | Confirm, loading |
| Insight | Hotspot detail | "AI label" lazmi |
| ETA | Job detail | `UNAVAILABLE` to "Andaza available nahi"; `calculatedAt` dikhayen |
| Analytics | `/staff/analytics` | Bounded date range |
| Audit | `/staff/audit` | Read only, paginated |
| Operational map | `/staff/map` | Stale location flag saaf dikhe |
| Public dustbins | `/map` extra layers | Public-safe fields |

## 10.9 Proposed bodies (CG-23)

```json
{ "assign":   { "teamId": "...", "vehicleId": "..." } }
{ "reject":   { "reason": "..." } }
{ "rework":   { "reason": "..." } }
{ "reopen":   { "reason": "..." } }
{ "link":     { "targetJobId": "..." } }
{ "comment":  { "text": "..." } }
{ "review":   { "rating": 5, "comment": "..." } }
{ "availability": { "availability": "AVAILABLE" } }
{ "location": { "lat": 24.93, "lng": 67.11 } }
```

---

# 11. Cross-cutting Rules

## 11.1 Geolocation hook

```ts
type GeoState =
  | { status: 'idle' }
  | { status: 'locating' }
  | { status: 'ready'; lat: number; lng: number; accuracyM: number }
  | { status: 'denied' }
  | { status: 'unavailable' };
```

- `getCurrentPosition` with `enableHighAccuracy: true`, `timeout: 10000`, `maximumAge: 60000`.
- Timeout aur error dono `unavailable`, retry ke saath.
- HTTPS ya localhost ke baghair kaam nahi karta. Phone ko laptop IP par test karne ke liye HTTPS tunnel chahiye.
- Default map center Karachi `24.8607, 67.0011` sirf dekhne ke liye; yeh user ki location ke tor par submit na ho.

## 11.2 Photo pipeline

1. Input: `accept="image/jpeg,image/png,image/webp"`. Camera ke liye `capture="environment"` wala alag button, gallery ke liye baghair `capture`.
2. Decode karein (`createImageBitmap`).
3. Longest side 1600 px tak resize.
4. JPEG quality 0.82 par export.
5. Phir bhi 5 MB se bara ho to quality kam karein.
6. Decode fail (maslan unsupported format) par: "Yeh photo nahi khul rahi, JPG photo chunein."
7. Preview `URL.createObjectURL`; remove ya unmount par revoke.

Canvas export metadata hata deta hai, lekin backend ki EXIF stripping phir bhi lazmi hai.

## 11.3 Forms

- Label visible; placeholder label ka badal nahi.
- Error field ke neeche, `aria-describedby` se juda.
- Submit par pehli error par focus.
- Server `details` ko field names se map karein; na ho sake to form ke upar.
- Backend limits client par bhi, lekin server final.

## 11.4 Accessibility

- [ ] Text contrast kam se kam 4.5:1.
- [ ] Har icon button par accessible name.
- [ ] Visible focus ring.
- [ ] Heat strip `role="status"`; `DANGER` rang ke ilawa lafz aur icon se.
- [ ] Toast `aria-live="polite"`.
- [ ] Sheet mein focus trap aur wapsi.
- [ ] Map ke har kaam ka list ya text badal.
- [ ] 200% zoom par layout na toote.
- [ ] `prefers-reduced-motion` respect.

## 11.5 Security aur privacy

- [ ] `dangerouslySetInnerHTML` user ya AI text par kabhi nahi.
- [ ] Token, email, coordinates console mein log na hon.
- [ ] `userId`, `role`, `teamId`, `status` kisi body mein na jayen.
- [ ] External links par `rel="noopener noreferrer"`.
- [ ] Logout par query cache aur session draft clear.
- [ ] Location sirf user action ya granted permission par.
- [ ] Production build mein demo controls sirf jaan boojh kar on hon.

## 11.6 Performance

- Route level lazy loading; Leaflet alag chunk.
- List images lazy, fixed aspect ratio taake layout na hile.
- Staff aur P2 code citizen bundle mein na aaye.
- Slow 3G par Home ke buttons heat se pehle usable.
- Cloudinary URLs ho to thumbnail size maangen (backend URL ke mutabiq).

## 11.7 Offline aur slow network

- Offline banner dikhe, submit buttons band.
- Cached data dikhe to "purana ho sakta hai" line.
- Offline queue nahi; draft form screen par mehfooz rahe.
- Upload par "Photo bhej rahe hain, screen band na karein."

## 11.8 Installability

`manifest.webmanifest` aur icons se "Add to home screen" ho sakta hai. Service worker is scope mein nahi, taake demo ke din purana cache masla na banaye.

---

# 12. Testing

## 12.1 Levels

| Level | Tool | Kya |
|---|---|---|
| Unit | Vitest | schemas, formatters, status label mapping, `next` path check |
| Component | Testing Library + MSW | har screen ke states |
| E2E | Playwright | golden paths, asal backend + test database |
| Manual | Asal phone | camera, GPS, denied permission, slow network |

## 12.2 MSW fixtures

```text
tests/msw/handlers/auth.ts
tests/msw/handlers/requests.ts
tests/msw/handlers/jobs.ts
tests/msw/handlers/heat.ts
tests/fixtures/heat.normal.json
tests/fixtures/heat.danger.json
tests/fixtures/heat.unknown.json
tests/fixtures/job.open.json
tests/fixtures/job.claimed-by-me.json
tests/fixtures/job.hazardous.json
```

MSW sirf tests aur local development mein. Production build mein mock data kabhi nahi.

## 12.3 P0 test cases

| ID | Case | Expected |
|---|---|---|
| T01 | Register body | `role` nahi |
| T02 | Duplicate email | Field error |
| T03 | Wrong password | General error |
| T04 | Protected route guest | Login with `next` |
| T05 | `next=//evil.com` | Ignore |
| T06 | Report baghair photo | Submit blocked |
| T07 | Report double tap | Ek request |
| T08 | Report retry | Same `clientRequestId` |
| T09 | Location denied | Manual pin se submit |
| T10 | 413 upload | Photo error, form mehfooz |
| T11 | Nearby empty | Empty state |
| T12 | Claim success | Bottom bar badle |
| T13 | Claim conflict | Message aur refetch |
| T14 | Claim limit | Meri clean-ups link |
| T15 | Hazardous job | Claim button nahi |
| T16 | Release | List par wapas |
| T17 | Done baghair photo | Disabled |
| T18 | Done success | Proof dikhe |
| T19 | Heat 4 levels | Sahi text aur tone |
| T20 | Heat provider fail | `UNKNOWN` + places |
| T21 | Simulated | Tag dikhe |
| T22 | Foreign request | Not found |
| T23 | 401 | Session clear |

## 12.4 E2E golden path

1. User A register karta hai.
2. A photo aur location se report bhejta hai.
3. User B register karta hai (alag browser context).
4. B nearby mein job dekhta aur claim karta hai.
5. B after photo se done karta hai.
6. A apni report par "Hal ho gaya" aur after photo dekhta hai.
7. A heat screen par simulate `DANGER` karke water aur shade points dekhta hai.

Playwright mein `geolocation` aur permission context se set karein; photo `setInputFiles` fixture se.

## 12.5 Required commands

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run e2e
```

Jo command chali nahi, report mein `NOT RUN` likhen.

---

# 13. Development Phases aur Task Prompts

Order fixed hai. Har phase ka gate pass hone ke baad agla.

| Phase | Naam | Priority | Backend dependency |
|---|---|---|---|
| FE-0 | Contract freeze | P0 | CG-01 se 11, 17 |
| FE-1 | Foundation aur design system | P0 | SK-1 |
| FE-2 | Auth | P0 | SK-2 |
| FE-3 | Report aur meri reports | P0 | SK-3 |
| FE-4 | Volunteer flow | P0 | SK-4 |
| FE-5 | Heat aur places | P0 | SK-5 |
| FE-6 | Golden path aur deploy | P0 | SK-6 |
| FE-7 | Boosters | P1 | SK-7 |
| FE-8 | Staff setup | P2 | SK-8 |
| FE-9 | Team workflow | P2 | SK-9 |
| FE-10 | Engagement | P2 | SK-10 |
| FE-11 | Intelligence | P2 | SK-11 |
| FE-12 | Hardening | P2 | SK-12 |

FE-2 se FE-5 MSW mocks par backend ke saath parallel ban sakte hain, lekin gate **asal backend** par pass ho.

**Time kam ho to:** FE-0 se FE-6, phir FE-7 mein sirf recyclables (task bonus). Baqi sab baad mein.

## 13.1 Master prompt (har task ke saath)

```text
You are a senior React + TypeScript engineer building the Saaf Karachi frontend.
Read docs/saaf-karachi-frontend-plan.md and docs/saaf-karachi-backend-plan.md, then inspect the repo.
The backend plan owns fields, endpoints, roles and statuses. The frontend plan owns screens and architecture.
Do not invent any endpoint, field, role or status. If a contract is missing or differs, stop and report.
Implement only the task named below. No placeholder screens, dead buttons or mock data in production code.
Every data screen has loading, empty, error and success states. Mobile first at 360px width.
No fetch in components; use feature api.ts and hooks.ts.
Run typecheck, lint, tests and build; report actual results. Do not commit, push or deploy without approval.
Report: files, behavior, tests with results, acceptance checklist, blockers.
```

## 13.2 FE-0: Contract freeze

| Task | Kaam |
|---|---|
| FE-0-1 | Backend repo ke asal responses dekh kar Section 2 se compare |
| FE-0-2 | Gaps backend plan mein add |
| FE-0-3 | Zod schemas aur fixtures usi contract se |

**Gate:** har P0 endpoint ka example request aur response likha ho.

```text
TASK FE-0: Compare section 2 of the frontend plan with the backend code and plan.
Produce a table: endpoint, expected shape, actual shape, action needed. Change no code.
```

## 13.3 FE-1: Foundation

| Task | Kaam |
|---|---|
| FE-1-1 | Vite, strict TS, ESLint, Vitest, folder structure |
| FE-1-2 | `env.ts` validation, flags |
| FE-1-3 | Tokens, fonts, shared UI components |
| FE-1-4 | API client, errors, query client |
| FE-1-5 | Router, layouts, error boundary, not found, offline banner |
| FE-1-6 | i18n dictionaries |

**Gate:** build pass; client ke success, fail, timeout tests pass.

```text
TASK FE-1: Build the foundation from sections 4, 5 and 7. No feature screens yet.
Acceptance: strict typecheck, API client tests for envelope, ApiError, timeout and 401.
```

## 13.4 FE-2: Auth

| Task | Kaam |
|---|---|
| FE-2-1 | Auth api, schemas, provider |
| FE-2-2 | S01, S02 |
| FE-2-3 | Guards, role home |
| FE-2-4 | S12 profile aur local logout |

**Gate:** T01 se T05 aur T23 pass.

```text
TASK FE-2: Implement S01, S02, S12 and guards (section 6). Only register, login and me endpoints.
```

## 13.5 FE-3: Report

| Task | Kaam |
|---|---|
| FE-3-1 | `useGeolocation`, `LocationPicker`, `BaseMap` |
| FE-3-2 | `compressImage`, `PhotoInput` |
| FE-3-3 | S05 report with idempotency |
| FE-3-4 | S06 list |
| FE-3-5 | S07 detail aur proof |

**Gate:** T06 se T10, T22; phone se asal report.

```text
TASK FE-3: Implement S05, S06, S07 and the device utilities (sections 8, 11.1, 11.2).
Reuse the same clientRequestId on retry. Do not add P1 AI or duplicate UI yet.
```

## 13.6 FE-4: Volunteer flow

| Task | Kaam |
|---|---|
| FE-4-1 | Jobs api, schemas, keys |
| FE-4-2 | S08 list aur map |
| FE-4-3 | S09 detail, safety sheet, claim, release |
| FE-4-4 | S10 meri clean-ups |
| FE-4-5 | S11 mark done |

**Gate:** T11 se T18; do devices par parallel claim.

```text
TASK FE-4: Implement S08 to S11. No optimistic updates for claim, release or done.
Handle JOB_ALREADY_CLAIMED, CLAIM_LIMIT_REACHED, JOB_NOT_CLAIMABLE and INVALID_TRANSITION.
```

## 13.7 FE-5: Heat

| Task | Kaam |
|---|---|
| FE-5-1 | Heat api, schemas |
| FE-5-2 | Heat strip |
| FE-5-3 | S04 map, list, filters, directions |
| FE-5-4 | S03 Home compose |
| FE-5-5 | Demo controls behind flag |

**Gate:** T19 se T21; location denied path.

```text
TASK FE-5: Implement S03 and S04. Never calculate heat level on the client.
Demo controls exist only when VITE_DEMO_CONTROLS=true.
```

## 13.8 FE-6: Golden path aur deploy

| Task | Kaam |
|---|---|
| FE-6-1 | E2E (12.4) |
| FE-6-2 | Accessibility aur 360px pass |
| FE-6-3 | README aur env example |
| FE-6-4 | Deploy (approval ke baad) |

**Gate:** deployed URL par poora P0 flow phone se. **Yahan se submission safe hai.**

```text
TASK FE-6: Add the golden path E2E, fix only P0 defects, document setup.
Prepare deployment but do not deploy until I approve.
```

## 13.9 FE-7: Boosters

| Task | Kaam |
|---|---|
| FE-7-1 | Recyclables card (CG-12) |
| FE-7-2 | Refresh aur logout (CG-15) |
| FE-7-3 | Duplicate suggestions (CG-13) |
| FE-7-4 | Public map (CG-14) |
| FE-7-5 | Admin places (CG-16) |
| FE-7-6 | OpenAPI type check |

**Gate:** AI band ho to P0 E2E phir bhi pass.

```text
TASK FE-7-<n>: Implement only the named P1 item from section 9, behind VITE_FEATURE_P1.
If its contract gap is not resolved in the backend, stop and report.
```

## 13.10 FE-8 se FE-12

| Phase | Screens | Gate |
|---|---|---|
| FE-8 | 10.1, 10.2, 10.3, 10.6 | Role ke hisaab se nav aur write buttons ke tests |
| FE-9 | 10.4, 10.5, operational map | Har status par sirf valid button |
| FE-10 | 10.7, audit | Foreign data na dikhe |
| FE-11 | 10.8 | AI labels, `UNAVAILABLE` states |
| FE-12 | Security, bundle, a11y, traceability | Koi critical ya high issue open na ho |

```text
TASK FE-<phase>: First list the contracts needed for this phase and confirm each exists in the backend.
Then implement only those screens behind VITE_FEATURE_P2. Never expose a route with a missing contract.
```

---

# 14. Deploy, Demo aur Done

## 14.1 Deploy

- Static hosting (Vercel, Netlify ya Cloudflare Pages).
- Build `npm run build`, output `dist`.
- SPA rewrite: har path `index.html` par, warna refresh par 404.
- `VITE_API_BASE_URL` deployed backend ka HTTPS URL.
- Backend `CORS_ORIGINS` mein frontend ka exact origin add karein.
- Build ke baad env badle to dobara build.
- Demo se pehle backend `/health` aur `/ready` check karein.

## 14.2 Demo setup

| Cheez | Value |
|---|---|
| Backend | `DEMO_MODE=true`, seed places |
| Frontend | `VITE_DEMO_CONTROLS=true` |
| Accounts | Do citizen accounts pehle se |
| Devices | Phone (reporter), laptop ya doosra phone (volunteer) |
| Backup | Recorded video |

## 14.3 Demo script (screens ke saath)

| Step | Screen | Kya dikhayen |
|---|---|---|
| 1 | Home | Problem ek line mein |
| 2 | S05 | Photo aur location se report |
| 3 | S08, S09 | Doosre account se claim, safety note |
| 4 | S11 | After photo |
| 5 | S07 | Pehle account par proof |
| 6 | S04 | Simulate `DANGER`, paani aur saaya (batayen ke simulated hai) |
| 7 | S05 | Gemini recyclables (P1 bana ho to) |
| 8 | Staff | Team assign aur verify (P2 bana ho tabhi) |

December mein asal mausam `NORMAL` aane ka imkaan zyada hai, is liye simulate zaroor test karein. Task rules mein pre-written code ki ijazat organizer se confirm karein.

## 14.4 Feature traceability

| Feature ID | Screen | API | Phase |
|---|---|---|---|
| F-AUTH-01 | S02 | `/auth/register` | FE-2 |
| F-AUTH-02 | S01, S12 | `/auth/login`, `/me` | FE-2 |
| F-AUTH-03 | Client, S12 | `/auth/refresh`, `/logout` | FE-7 |
| F-AUTH-04, 05 | 10.1 | invite, activate, reset | FE-8 |
| F-REP-01 | S05 | `POST /requests` | FE-3 |
| F-REP-02 | S08 | `/jobs/nearby` | FE-4 |
| F-REP-03 | S06, S07 | `/requests/mine`, `/:id` | FE-3 |
| F-REP-04, 05, 06, 08 | 10.7 | requests, comments, review, history | FE-10 |
| F-REP-07 | 9.2 | `/requests/duplicates` | FE-7 |
| F-VOL-01, 02 | S09 | claim, release | FE-4 |
| F-VOL-03 | S11 | done | FE-4 |
| F-VOL-04 | S09, S10 | `claimExpiresAt` | FE-4 (backend rule P1) |
| F-OPS-01, 02 | 10.3 | admin requests | FE-8 |
| F-OPS-03, 04, 05 | 10.6 | teams, vehicles, zones | FE-8 |
| F-OPS-06, 09 | 10.4 | assign, verify, rework | FE-9 |
| F-OPS-07, 08, 10 | 10.5 | team endpoints | FE-9 |
| F-HEAT-01, 02, 03 | S03, S04 | `/heat`, `/places/nearby` | FE-5 |
| F-HEAT-04 | 9.5 | `/admin/places` | FE-7 |
| F-MAP-01 | `/map` layers | `/map/public` | FE-11 |
| F-MAP-02 | 9.4 | `/map/public` | FE-7 |
| F-MAP-03 | `/staff/map` | `/admin/map` | FE-9 |
| F-AI-01 | 9.1 | `/ai/recyclables` | FE-7 |
| F-AI-02 se 06 | 10.8 | AI endpoints | FE-11 |
| F-INT-01, 02, 05 | 10.8 | hotspots, ETA, analytics | FE-11 |
| F-INT-03, 04 | 10.7, 10.8 | notifications, audit | FE-10 |
| F-DOC-01 | 9.6 | OpenAPI | FE-7 |
| F-DOC-02 | Demo | seed (backend) | FE-6 |
| F-DOC-03 | Koi UI nahi | runbook | Backend only |

## 14.5 Screen ka Definition of Done

Koi screen "done" tabhi hai jab:

- [ ] Asal backend se wired ho.
- [ ] Loading, empty, error, success states hon.
- [ ] Har button koi asal kaam kare.
- [ ] 360px par theek ho.
- [ ] Keyboard aur screen reader basics pass.
- [ ] Dono languages ke strings hon.
- [ ] Tests pass hon.

## 14.6 Release Definition of Done

### P0
- [ ] Register, login
- [ ] Photo aur location se report
- [ ] Claim, release, done
- [ ] Double claim ka saaf message
- [ ] Proof reporter ko dikhe
- [ ] Heat warning, water aur shade points
- [ ] Deployed URL par phone se golden path

### P1
- [ ] Recyclable detection
- [ ] Refresh aur logout
- [ ] Duplicate suggestions
- [ ] Public map aur admin places

### P2
- [ ] Staff console aur team workflow
- [ ] Comments, reviews, notifications, audit
- [ ] Hotspots, ETA, analytics, AI extras
- [ ] Hardening

## 14.7 Risks

| Risk | Bachao |
|---|---|
| Contract mismatch | FE-0 pehle |
| Venue internet slow | Photo compression, recorded demo |
| Phone par GPS ya camera band | HTTPS, manual pin, gallery option |
| Map tiles load na hon | List view poori kaam kare |
| P2 mein time zaya | Flags off, P0 gate pehle |
| Demo data asli lage | `DemoTag` hamesha |
