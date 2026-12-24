# Saaf Karachi: Backend Feature and Development Plan (v3, Locked)

**Event:** CodeStorm, Hack Day Karachi (Task 4 of 6: Clean and cool)
**Stack:** Node.js, Express, TypeScript, MongoDB (Mongoose)
**Scope:** Backend. Yeh v1 aur v2 dono ko replace karta hai.

---

# Part A: Hackathon Outline

## A1. Problem

Karachi ki galiyon mein kachra jama hota hai, aur shadeed garmi families ko risk mein daalti hai.

## A2. Task card requirements

| # | Requirement | Feature IDs | Priority |
|---|---|---|---|
| M1 | Photo aur location ke saath garbage report | F-REP-01 se 03 | P0 |
| M2 | Volunteer clean-up claim kare aur done mark kare | F-VOL-01 se 04 | P0 |
| M3 | Heat warning, qareebi water aur shade points | F-HEAT-01 se 04 | P0 |
| B1 | Gemini photo se recyclable cheezen pehchane | F-AI-01 | P1 |

## A3. Solution (one line)

Citizen kachra report karta hai, volunteer ya municipal team saaf karti hai, proof sab dekhte hain, aur garmi mein qareebi paani aur saaya milta hai.

## A4. Priority ka matlab

| Priority | Matlab | Rule |
|---|---|---|
| P0 | Task card ya uske liye zaroori foundation | Iske baghair submit nahi |
| P1 | Demo ko strong banata hai | P0 pass hone ke baad |
| P2 | Full product features | P1 ke baad, time bache to |

## A5. Scope lock rules

1. Feature list is document par lock hai.
2. Naya idea `docs/backlog.md` mein jaye, code mein nahi.
3. Koi P2 kaam shuru na ho jab tak P0 ka golden path test pass na ho.
4. API contract badle to pehle yeh file update ho, phir code.
5. Adhoora feature route par expose na ho.

---

# Part B: Users and Permissions

## B1. Roles

| Role | Kaun | Kaise banta hai |
|---|---|---|
| `CITIZEN` | Aam user, volunteer bhi yahi | Public registration |
| `TEAM_HEAD` | Municipal clean-up team ka lead | Admin invite |
| `SUPERVISOR` | Review aur verification | Admin invite |
| `ADMIN` | Poora system | Seed ya Admin invite |

Volunteer alag role nahi. Har `CITIZEN` job claim kar sakta hai.

## B2. Permission matrix

| Action | Citizen | Team Head | Supervisor | Admin |
|---|---|---|---|---|
| Report / pickup request banana | Yes | No | No | No |
| Apni requests dekhna | Yes | No | No | No |
| Volunteer job claim | Yes | No | No | No |
| Apni team ki jobs | No | Yes | No | No |
| Request review aur link | No | No | Yes | Yes |
| Job assign | No | No | Yes | Yes |
| Team job verify | No | No | Yes | Yes |
| Teams, vehicles, zones manage | No | No | Read | Yes |
| Places manage | No | No | No | Yes |
| Staff invite | No | No | No | Yes |
| Analytics aur audit | No | No | Yes | Yes |
| Heat aur public map | Yes | Yes | Yes | Yes |

## B3. Ownership rules

- `userId`, `role`, `teamId` hamesha auth context se aaye, request body se kabhi nahi.
- Citizen sirf apni private request dekh sakta hai.
- Team Head sirf apni team ki job dekh aur badal sakta hai.
- Team Head apna kaam verify nahi kar sakta.
- Foreign resource par `404` do taake uska wajood leak na ho.

---

# Part C: Feature Catalogue (Locked)

## C1. Auth and accounts

| ID | Feature | Priority | Acceptance |
|---|---|---|---|
| F-AUTH-01 | Register | P0 | Role hamesha `CITIZEN`; duplicate email par `409` |
| F-AUTH-02 | Login aur me | P0 | Ghalat email aur password ka same error |
| F-AUTH-03 | Refresh aur logout | P1 | Token rotate ho; purana reuse par session revoke |
| F-AUTH-04 | Staff invite | P2 | One-time, expiring, hashed token |
| F-AUTH-05 | Password recovery | P2 | Response account ka wajood na bataye |

## C2. Requests

| ID | Feature | Priority | Acceptance |
|---|---|---|---|
| F-REP-01 | Garbage report | P0 | Photo, location, description; job bhi bane |
| F-REP-02 | Nearby open jobs | P0 | Radius aur pagination bounded |
| F-REP-03 | My requests aur detail | P0 | Sirf owner |
| F-REP-04 | Pickup request | P2 | Sirf team ko assign ho; volunteers ko na dikhe |
| F-REP-05 | Comments | P2 | Owner aur staff; max 500 characters |
| F-REP-06 | Rating aur review | P2 | 1 se 5; job complete hone ke baad; ek baar |
| F-REP-07 | Duplicate suggestions | P1 | Sirf suggestion; auto delete ya merge nahi |
| F-REP-08 | Timeline | P2 | Citizen-safe history |

## C3. Volunteer flow

| ID | Feature | Priority | Acceptance |
|---|---|---|---|
| F-VOL-01 | Claim | P0 | Do parallel claims mein sirf ek kamyab |
| F-VOL-02 | Release | P0 | Sirf claim karne wala |
| F-VOL-03 | Mark done | P0 | After photo lazmi |
| F-VOL-04 | Claim expiry | P1 | 24 ghante baad dobara claim ho sake |

## C4. Team operations

| ID | Feature | Priority | Acceptance |
|---|---|---|---|
| F-OPS-01 | Admin request review | P2 | Approve ya reason ke saath reject |
| F-OPS-02 | Requests ko ek job se link | P2 | Many requests, one job |
| F-OPS-03 | Teams CRUD | P2 | Ek Team Head, ek active team |
| F-OPS-04 | Vehicles CRUD | P2 | Ek vehicle, ek active team |
| F-OPS-05 | Service zones | P2 | Valid GeoJSON Polygon |
| F-OPS-06 | Assign aur reassign | P2 | Eligibility pass; double assignment nahi |
| F-OPS-07 | Accept aur start | P2 | Sirf assigned Team Head |
| F-OPS-08 | Evidence aur completion | P2 | Before aur after photo lazmi |
| F-OPS-09 | Verify aur rework | P2 | Rework par reason lazmi |
| F-OPS-10 | Duty location | P2 | Sirf duty par, permission ke saath |

## C5. Places, map aur heat

| ID | Feature | Priority | Acceptance |
|---|---|---|---|
| F-HEAT-01 | Heat warning | P0 | Level, feels-like, advice |
| F-HEAT-02 | Nearby water aur shade | P0 | Distance ke hisaab se sorted |
| F-HEAT-03 | Demo simulate | P0 | Sirf `DEMO_MODE=true` |
| F-HEAT-04 | Places manage | P1 | Admin only |
| F-MAP-01 | Garbage points aur dustbins | P2 | Public-safe fields |
| F-MAP-02 | Public map | P1 | Koi private data nahi |
| F-MAP-03 | Admin operational map | P2 | Jobs, teams, stale location flag |

## C6. AI

| ID | Feature | Priority | Acceptance |
|---|---|---|---|
| F-AI-01 | Recyclable detection | P1 | Validated JSON; fail ho to report na ruke |
| F-AI-02 | Category classification | P2 | Sirf approved enum |
| F-AI-03 | Roman Urdu complaint assistant | P2 | Editable draft; auto submit nahi |
| F-AI-04 | Team recommendation explanation | P2 | Ranking code kare, Gemini sirf samjhaye |
| F-AI-05 | Hotspot insights | P2 | Aggregated data; AI label |
| F-AI-06 | Duplicate similarity | P2 | Optional confidence score |

## C7. Intelligence aur admin

| ID | Feature | Priority | Acceptance |
|---|---|---|---|
| F-INT-01 | Hotspot scoring | P2 | Deterministic aur explainable |
| F-INT-02 | ETA | P2 | Data kam ho to `UNAVAILABLE` |
| F-INT-03 | In-app notifications | P2 | List aur mark read |
| F-INT-04 | Audit log | P2 | Append-only |
| F-INT-05 | Analytics | P2 | Bounded date range |
| F-DOC-01 | OpenAPI | P1 | Sirf implemented routes |
| F-DOC-02 | Demo seed | P0 | Idempotent; production mein band |
| F-DOC-03 | Backup runbook | P2 | Restore steps documented |

---

# Part D: User Flows

## D1. Report to clean (volunteer)

1. Citizen login karta hai.
2. Photo leta hai aur location confirm karta hai.
3. Backend photo upload karke `Request` aur `Job` banata hai.
4. Doosra citizen nearby jobs dekhta hai.
5. Job claim karta hai.
6. Saaf karke after photo upload karta hai.
7. Job `DONE`, linked requests `RESOLVED`.
8. Reporter ko notification aur proof milta hai.

## D2. Municipal team flow

1. Admin ya Supervisor request review karta hai.
2. Zaroorat ho to duplicate requests ek job se link karta hai.
3. Eligible team aur vehicle assign karta hai.
4. Team Head accept aur start karta hai.
5. After photo ke saath completion submit karta hai.
6. Supervisor verify karta hai ya rework mangta hai.
7. Verify par linked requests `RESOLVED`.

## D3. Heat flow

1. App location bhejta hai.
2. Backend cached ya fresh weather leta hai.
3. Level calculate hota hai.
4. Qareebi water aur shade points ke saath response jata hai.

---

# Part E: Architecture

## E1. Style

Modular monolith. Ek deployable service, saaf module boundaries.

```text
Client -> Express -> middleware -> route -> controller -> service -> model -> MongoDB
                                                   |
                                                   +-> adapters: storage, weather, Gemini, email
```

## E2. Folder structure

```text
backend/
  src/
    app.ts
    server.ts
    routes.ts
    config/
      env.ts
      constants.ts
    database/
      mongoose.ts
      indexes.ts
      transaction.ts
    common/
      errors/
      middleware/
      http/
      validation/
      logger/
      utils/
    adapters/
      storage/
      weather/
      ai/
      email/
    modules/
      health/
      auth/
      users/
      media/
      requests/
      jobs/
      heat/
      places/
      teams/
      vehicles/
      zones/
      map/
      hotspots/
      ai/
      notifications/
      audit/
      analytics/
    scripts/
      seed.ts
  tests/
    unit/
    integration/
    e2e/
    fixtures/
  docs/
```

Module folder mein sirf zaroori files hon:

```text
modules/jobs/
  job.model.ts
  job.routes.ts
  job.controller.ts
  job.service.ts
  job.schema.ts
  job.transitions.ts
```

## E3. Layer rules

- Controller: input lo, service call karo, response do.
- Service: business rules, transactions, audit.
- Model: schema aur indexes.
- Adapter: third-party SDK sirf yahan.
- Ek module doosre ka model direct na chhere; uski service call kare.

---

# Part F: Data Models

Har collection mein `createdAt` aur `updatedAt` ho.

## F1. User

| Field | Type | Rule |
|---|---|---|
| `name` | string | 2 se 80 |
| `email` | string | unique, lowercase |
| `passwordHash` | string | `select: false` |
| `role` | enum | B1 ke roles |
| `status` | enum | `INVITED`, `ACTIVE`, `SUSPENDED` |
| `language` | enum | `en`, `roman-ur` |

## F2. Session aur OneTimeToken

| Field | Rule |
|---|---|
| `userId` | indexed |
| `tokenHash` | raw token kabhi store nahi |
| `familyId` | refresh rotation ke liye (Session) |
| `purpose` | `INVITE`, `RESET` (OneTimeToken) |
| `expiresAt` | TTL index |
| `usedAt`, `revokedAt` | reuse rokne ke liye |

## F3. Media

| Field | Rule |
|---|---|
| `ownerId` | uploader |
| `publicId`, `url` | storage reference |
| `mimeType`, `sizeBytes` | verified |
| `purpose` | `REPORT`, `BEFORE`, `AFTER` |
| `attachedTo` | orphan cleanup ke liye |

## F4. Request (citizen ki taraf)

| Field | Type | Rule |
|---|---|---|
| `citizenId` | ObjectId | auth se |
| `type` | enum | `GARBAGE_REPORT`, `PICKUP` |
| `category` | enum | `HOUSEHOLD`, `CONSTRUCTION`, `ORGANIC`, `RECYCLABLE`, `HAZARDOUS`, `OTHER` |
| `description` | string | max 500 |
| `location` | Point | `[lng, lat]` |
| `address` | string | optional |
| `mediaIds` | ObjectId[] | max 3 |
| `status` | enum | G1 |
| `jobId` | ObjectId | linked job |
| `rejectionReason` | string | reject par lazmi |
| `recyclables` | object[] | AI suggestion |
| `clientRequestId` | string | idempotency |

## F5. Job (kaam ki taraf)

| Field | Type | Rule |
|---|---|---|
| `requestIds` | ObjectId[] | ek ya zyada |
| `location` | Point | pehli request se |
| `category`, `priority` | enum | priority `LOW`, `MEDIUM`, `HIGH` |
| `kind` | enum | `GARBAGE_REPORT`, `PICKUP` |
| `status` | enum | G2 |
| `assigneeType` | enum | `VOLUNTEER`, `TEAM`, null |
| `volunteerId` | ObjectId | volunteer claim |
| `teamId`, `vehicleId` | ObjectId | team assignment |
| `zoneId` | ObjectId | optional |
| `claimedAt`, `startedAt`, `completedAt` | Date | |
| `afterMediaIds` | ObjectId[] | completion proof |
| `verifiedBy`, `verifiedAt` | | team jobs |
| `reworkReason` | string | |
| `eta` | object | `estimatedAt`, `basis` |
| `version` | number | optimistic concurrency |

Har garbage report ke saath `OPEN` job banti hai. Admin duplicates link kare to request purani job se nikal kar target job mein jati hai, aur khali job `CANCELLED` hoti hai. Sirf `OPEN` jobs link ho sakti hain.

## F6. Team, Vehicle, ServiceZone

| Collection | Fields |
|---|---|
| Team | `name`, `headId`, `zoneId`, `vehicleId`, `availability`, `isActive`, `lastLocation`, `lastLocationAt` |
| Vehicle | `registrationNo` (unique), `type`, `capacityKg`, `status`, `teamId` |
| ServiceZone | `name`, `area` (Polygon), `isActive` |

Availability: `OFF_DUTY`, `AVAILABLE`, `BUSY`.
Vehicle status: `AVAILABLE`, `IN_USE`, `MAINTENANCE`, `INACTIVE`.

## F7. Place

| Field | Rule |
|---|---|
| `name`, `address` | required name |
| `type` | `WATER`, `SHADE`, `GARBAGE_POINT`, `DUSTBIN` |
| `location` | Point |
| `isActive`, `isDemo` | sample data alag pehchana jaye |

## F8. Supporting collections

| Collection | Fields |
|---|---|
| Comment | `requestId`, `authorId`, `text` |
| Review | `requestId`, `citizenId`, `rating`, `comment` |
| History | `entityType`, `entityId`, `from`, `to`, `actorId`, `note` |
| Notification | `userId`, `type`, `title`, `body`, `entityRef`, `readAt`, `dedupeKey` |
| AuditLog | `actorId`, `action`, `entityType`, `entityId`, `requestId`, `meta` |
| Hotspot | `cellKey`, `centroid`, `score`, `severity`, `counts`, `windowStart`, `calculatedAt` |

## F9. Indexes

| Collection | Index | Query |
|---|---|---|
| User | unique `email` | login |
| Request | `{citizenId:1, createdAt:-1}` | my requests |
| Request | unique `{citizenId:1, clientRequestId:1}`, partial | retry |
| Request | `location: 2dsphere` | duplicates |
| Job | `location: 2dsphere` | nearby |
| Job | `{status:1, createdAt:-1}` | lists |
| Job | `{volunteerId:1, status:1}` | my claims |
| Job | `{teamId:1, status:1}` | team jobs |
| Place | `location: 2dsphere` | nearby places |
| Vehicle | unique `registrationNo` | duplicates |
| Review | unique `{requestId:1, citizenId:1}` | ek review |
| Notification | unique `dedupeKey` | duplicate rokna |
| Hotspot | unique `cellKey` | recalculation |

---

# Part G: State Machines

## G1. Request status

```text
SUBMITTED -> APPROVED -> RESOLVED
SUBMITTED -> REJECTED
SUBMITTED -> RESOLVED      (volunteer job done)
```

## G2. Job status

```text
Volunteer:
OPEN -> CLAIMED -> DONE
CLAIMED -> OPEN                  (release)
DONE -> OPEN                     (supervisor reopen with reason)

Team:
OPEN -> ASSIGNED -> ACCEPTED -> IN_PROGRESS -> AWAITING_VERIFICATION -> VERIFIED
AWAITING_VERIFICATION -> REWORK -> IN_PROGRESS
ASSIGNED -> OPEN                 (unassign before accept)
OPEN -> CANCELLED
```

## G3. Transition rules

| From | To | Actor | Condition |
|---|---|---|---|
| `OPEN` | `CLAIMED` | Citizen | `kind=GARBAGE_REPORT`, category not `HAZARDOUS` |
| `CLAIMED` | `DONE` | Claim owner | after photo |
| `CLAIMED` | `OPEN` | Claim owner | |
| `OPEN` | `ASSIGNED` | Supervisor, Admin | eligibility pass |
| `ASSIGNED` | `ACCEPTED` | Team Head | own team |
| `ACCEPTED` | `IN_PROGRESS` | Team Head | own team |
| `IN_PROGRESS` | `AWAITING_VERIFICATION` | Team Head | after photo |
| `AWAITING_VERIFICATION` | `VERIFIED` | Supervisor, Admin | |
| `AWAITING_VERIFICATION` | `REWORK` | Supervisor, Admin | reason |

- Koi generic status `PATCH` nahi. Har transition ka apna endpoint.
- Update filter mein expected status aur owner dono hon.
- Match na ho to `409`.
- Har transition `History` mein likha jaye.

---

# Part H: API Catalogue

Prefix: `/api/v1`

## H1. Envelope

```json
{ "success": true, "data": {}, "meta": { "page": 1, "limit": 20, "hasMore": false } }
```

```json
{ "success": false, "error": { "code": "JOB_ALREADY_CLAIMED", "message": "Job already claimed", "details": [] } }
```

## H2. Auth

| Method | Path | Role | Priority |
|---|---|---|---|
| POST | `/auth/register` | Public | P0 |
| POST | `/auth/login` | Public | P0 |
| GET | `/auth/me` | Any | P0 |
| POST | `/auth/refresh` | Public with token | P1 |
| POST | `/auth/logout` | Any | P1 |
| POST | `/auth/forgot-password` | Public | P2 |
| POST | `/auth/reset-password` | Token | P2 |
| POST | `/auth/activate` | Invite token | P2 |
| POST | `/admin/users/invite` | Admin | P2 |

## H3. Requests

| Method | Path | Role | Priority |
|---|---|---|---|
| POST | `/requests` | Citizen | P0 |
| GET | `/requests/mine` | Citizen | P0 |
| GET | `/requests/:id` | Owner | P0 |
| GET | `/requests/duplicates` | Citizen | P1 |
| GET | `/requests/:id/history` | Owner | P2 |
| GET, POST | `/requests/:id/comments` | Owner, staff | P2 |
| POST | `/requests/:id/review` | Owner | P2 |
| GET | `/admin/requests` | Supervisor, Admin | P2 |
| GET | `/admin/requests/:id` | Supervisor, Admin | P2 |
| POST | `/admin/requests/:id/approve` | Supervisor, Admin | P2 |
| POST | `/admin/requests/:id/reject` | Supervisor, Admin | P2 |
| POST | `/admin/requests/:id/link` | Supervisor, Admin | P2 |

## H4. Jobs

| Method | Path | Role | Priority |
|---|---|---|---|
| GET | `/jobs/nearby` | Citizen | P0 |
| GET | `/jobs/claimed` | Citizen | P0 |
| POST | `/jobs/:id/claim` | Citizen | P0 |
| POST | `/jobs/:id/release` | Claim owner | P0 |
| POST | `/jobs/:id/done` | Claim owner | P0 |
| GET | `/jobs/:id` | Scoped | P0 |
| POST | `/jobs/:id/reopen` | Supervisor, Admin | P2 |
| GET | `/admin/jobs` | Supervisor, Admin | P2 |
| GET | `/jobs/:id/eligible-teams` | Supervisor, Admin | P2 |
| POST | `/jobs/:id/assign` | Supervisor, Admin | P2 |
| POST | `/jobs/:id/unassign` | Supervisor, Admin | P2 |
| POST | `/jobs/:id/accept` | Team Head | P2 |
| POST | `/jobs/:id/start` | Team Head | P2 |
| POST | `/jobs/:id/complete` | Team Head | P2 |
| POST | `/jobs/:id/verify` | Supervisor, Admin | P2 |
| POST | `/jobs/:id/rework` | Supervisor, Admin | P2 |
| GET | `/jobs/:id/history` | Scoped | P2 |

Static routes (`/jobs/nearby`, `/jobs/claimed`, `/requests/mine`, `/requests/duplicates`) `:id` routes se pehle register hon.

## H5. Heat, places, map

| Method | Path | Role | Priority |
|---|---|---|---|
| GET | `/heat` | Public | P0 |
| GET | `/places/nearby` | Public | P0 |
| POST, PATCH, DELETE | `/admin/places` | Admin | P1 |
| GET | `/map/public` | Public | P1 |
| GET | `/admin/map` | Supervisor, Admin | P2 |

## H6. Operations

| Method | Path | Role | Priority |
|---|---|---|---|
| GET, POST, PATCH | `/admin/teams` | Admin | P2 |
| PUT | `/admin/teams/:id/vehicle` | Admin | P2 |
| GET, POST, PATCH | `/admin/vehicles` | Admin | P2 |
| GET, POST, PATCH | `/admin/zones` | Admin | P2 |
| GET | `/team/me` | Team Head | P2 |
| GET | `/team/jobs` | Team Head | P2 |
| PATCH | `/team/me/availability` | Team Head | P2 |
| PUT | `/team/me/location` | Team Head | P2 |

## H7. AI, insights, system

| Method | Path | Role | Priority |
|---|---|---|---|
| POST | `/ai/recyclables` | Citizen | P1 |
| POST | `/ai/classify` | Citizen | P2 |
| POST | `/ai/complaint-draft` | Citizen | P2 |
| GET | `/admin/jobs/:id/recommendations` | Supervisor, Admin | P2 |
| GET | `/admin/hotspots` | Supervisor, Admin | P2 |
| POST | `/admin/hotspots/recalculate` | Admin | P2 |
| GET | `/admin/hotspots/:id/insight` | Supervisor, Admin | P2 |
| GET | `/notifications` | Any | P2 |
| POST | `/notifications/:id/read` | Owner | P2 |
| GET | `/admin/audit` | Supervisor, Admin | P2 |
| GET | `/admin/analytics/overview` | Supervisor, Admin | P2 |
| GET | `/health` | Public | P0 |
| GET | `/ready` | Public | P0 |

## H8. Key contracts

`POST /requests` (multipart)

```text
photos: 1 se 3 images
type: GARBAGE_REPORT
category: HOUSEHOLD
description: Gali ke corner par kachra
lat: 24.93
lng: 67.11
clientRequestId: uuid
```

```json
{ "success": true, "data": { "requestId": "...", "jobId": "...", "status": "SUBMITTED" } }
```

`GET /heat?lat=24.93&lng=67.11`

```json
{
  "success": true,
  "data": {
    "level": "DANGER",
    "feelsLikeC": 43,
    "simulated": true,
    "advice": ["Paani piyen", "Dhoop se bachein"],
    "places": [{ "name": "Demo Water Point", "type": "WATER", "distanceM": 320, "isDemo": true }]
  }
}
```

`POST /ai/recyclables`

```json
{
  "success": true,
  "data": { "items": [{ "name": "Bottle", "material": "PLASTIC", "recyclable": true, "tip": "Dho kar alag rakhein" }] }
}
```

## H9. Error codes

| HTTP | Code |
|---|---|
| 400 | `VALIDATION_ERROR` |
| 401 | `UNAUTHENTICATED`, `INVALID_CREDENTIALS` |
| 403 | `FORBIDDEN` |
| 404 | `NOT_FOUND` |
| 409 | `EMAIL_TAKEN`, `JOB_ALREADY_CLAIMED`, `INVALID_TRANSITION`, `ASSIGNMENT_CONFLICT` |
| 413 | `FILE_TOO_LARGE` |
| 415 | `UNSUPPORTED_MEDIA` |
| 429 | `RATE_LIMITED` |
| 502 | `AI_UNAVAILABLE` |
| 500 | `INTERNAL_ERROR` |

---

# Part I: Business Rules

## I1. Heat level

| Feels like (`apparent_temperature`) | Level |
|---|---|
| Below 38°C | `NORMAL` |
| 38 se 41.9°C | `CAUTION` |
| 42°C ya zyada | `DANGER` |

- Source: Open-Meteo.
- Demo thresholds hain, medical standard nahi.
- Cache 10 minute, timeout 5 second.
- Provider fail: `UNKNOWN`, places phir bhi aayen.
- Places search radius default 2 km, max 10 km.

## I2. Volunteer claim

- Ek atomic update: `status=OPEN`, ya expired `CLAIMED`.
- Expiry: 24 ghante.
- `HAZARDOUS` aur `PICKUP` jobs claim nahi ho sakti.
- Ek volunteer ke max 3 active claims. User document par counter rakho aur claim ke saath transaction mein badlo.
- App volunteer ko safety note dikhaye: gloves pehnein, hazardous cheez na chhuein.

## I3. Team eligibility

Team tabhi eligible hai jab:

1. Team active ho.
2. Availability `AVAILABLE` ho.
3. Job zone mein ho ya team ka zone match kare.
4. Koi conflicting active job na ho.
5. Vehicle `AVAILABLE` aur capacity kaafi ho.

Har excluded team ke saath reason return karo. Ranking: zone match, kam workload, kam distance.

## I4. Duplicate suggestions

- 100 meter radius.
- Pichle 72 ghante.
- Same category aur unresolved.
- Max 5 candidates, private details ke baghair.
- Auto merge ya delete kabhi nahi.

## I5. Hotspot score

Window: 7 din. Area ko taqreeban 250 meter grid cells mein baanto.

```text
score = 3*unresolved + 2*highPriority + 1*uniqueReporters + 1*last24h - 2*activeJobs
```

| Score | Severity |
|---|---|
| 0 se 5 | `LOW` |
| 6 se 12 | `MEDIUM` |
| 13+ | `HIGH` |

Score kabhi negative na ho. Yeh heuristic hai, scientific formula nahi.

## I6. ETA

- Team ki active jobs, distance aur pichli completed jobs ke average se.
- 5 se kam completed jobs hon to `UNAVAILABLE`.
- Response mein `calculatedAt` aur basis ho.

## I7. Notifications

| Event | Kisko |
|---|---|
| Job claimed | Reporter |
| Job done | Reporter |
| Job assigned | Team Head |
| Completion submitted | Supervisors |
| Rework | Team Head |
| Verified | Reporter |
| Request rejected | Reporter |

Pehle database mein save. Delivery fail ho to committed kaam undo na ho.

---

# Part J: AI Rules

1. Gemini sirf backend se call ho.
2. Model name env se aaye.
3. Har response Zod se validate ho.
4. Timeout 15 second, per-user rate limit.
5. User text aur image untrusted input hain.
6. AI status, assignment, score ya permission kabhi nahi badalta.
7. AI fail ho to core flow chalta rahe.
8. Response par suggestion label ho.
9. Tests mein provider mock ho.

---

# Part K: Security and Scale

## K1. Security checklist

- Helmet aur exact-origin CORS.
- bcrypt password hashing.
- Access token 15 minute, refresh 30 din (P1 ke baad). P0 mein access token 1 din.
- Rate limit: auth, upload aur AI par strict.
- Zod validation params, query aur body par.
- Raw Mongo operators client se accept nahi.
- Image max 5 MB, sirf JPEG, PNG, WebP, content check ke saath.
- EXIF/GPS metadata strip.
- Logs mein password, token, API key redact.
- Production mein stack trace nahi.
- IDOR tests har scoped route par.
- Team location history 7 din se zyada na rakho.
- Public map par exact reporter identity kabhi nahi.

## K2. Scale path

| Stage | Kya karna |
|---|---|
| Hackathon | Stateless API, indexes, pagination, object storage |
| Growth | Multiple instances, Redis cache aur rate limit |
| Heavy load | Queue for AI aur notifications, direct signed uploads |
| Very large | Read replicas, monitoring, sharding sirf measurement ke baad |

Million users ki guarantee design se nahi, load testing se milti hai.

## K3. Environment

```env
NODE_ENV=development
PORT=4000
MONGODB_URI=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
CORS_ORIGINS=http://localhost:8081,http://localhost:5173
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
GEMINI_API_KEY=
GEMINI_MODEL=
EMAIL_PROVIDER_KEY=
DEMO_MODE=false
```

Transactions ke liye MongoDB replica set chahiye. Atlas use karo; standalone local Mongo par transactions nahi chalti.

---

# Part L: Development Plan

Order fixed hai. Har phase ka gate pass hone ke baad hi agla.

## L0. Master prompt (har run ke saath)

```text
You are a senior Express + TypeScript + MongoDB engineer. Read docs/saaf-karachi-backend-plan.md and inspect the repository before editing. The plan is the source of truth: do not invent fields, endpoints, roles or statuses. If something is missing or contradictory, ask. Implement only the phase named below. Keep controllers thin. Check official docs before using a third-party SDK. Never commit secrets. Run typecheck, lint, tests and build, and report actual results. Stop after the phase.
```

## L1. Phase 0: Foundation (P0)

- Project, strict TypeScript, ESLint.
- Env validation, Mongo lifecycle.
- Request ID, Helmet, CORS, body limit, logger.
- AppError, error handler, response helpers.
- `/health`, `/ready`, test harness.

**Gate:** build aur tests pass, health routes chalein.

## L2. Phase 1: Auth (P0)

- User model, register, login, me.
- Auth aur role middleware.
- Auth rate limit.

**Gate:** role injection aur ghalat password tests pass.

## L3. Phase 2: Reports and jobs (P0)

- Storage adapter aur Media model.
- Request aur Job models, indexes.
- Create report (transaction), mine, detail, nearby.
- Idempotency aur failed upload cleanup.

**Gate:** ek report se exactly ek request aur ek job bane.

## L4. Phase 3: Volunteer flow (P0)

- Claim, release, done.
- Transition service aur History.
- Claim expiry aur active claim limit.

**Gate:** parallel claim test pass.

## L5. Phase 4: Heat and places (P0)

- Place model, seed script.
- Weather adapter, thresholds, cache.
- `/heat`, `/places/nearby`, simulate guard.

**Gate:** har threshold aur provider failure test pass.

## L6. Phase 5: Golden path and deploy (P0)

- E2E: register, report, claim, done, heat.
- Deploy, demo seed, README examples.

**Gate:** deployed URL par poora P0 flow chale. **Yahan se submission safe hai.**

## L7. Phase 6: Demo boosters (P1)

- Recyclable detection.
- Refresh token aur logout.
- Duplicate suggestions.
- Public map, places admin, OpenAPI.

**Gate:** AI band hone par bhi P0 chale.

## L8. Phase 7: Operations setup (P2)

- Staff invite, password recovery.
- Teams, vehicles, zones.
- Request review aur linking.

**Gate:** permission aur conflict tests pass.

## L9. Phase 8: Team workflow (P2)

- Eligibility, assign, unassign.
- Accept, start, complete, verify, rework, reopen.
- Duty location, admin map.

**Gate:** har transition ka valid aur invalid test.

## L10. Phase 9: Engagement (P2)

- Pickup request, comments, reviews, timeline.
- Notifications, audit log.

**Gate:** foreign user access denied.

## L11. Phase 10: Intelligence (P2)

- Hotspots, ETA, analytics.
- Classification, complaint assistant.
- Recommendations, insights, similarity.

**Gate:** deterministic results same input par same hon.

## L12. Phase 11: Hardening (P2)

- Security review, index review, query limits.
- Backup aur restore runbook.
- Final OpenAPI audit.

**Gate:** koi critical ya high issue open na ho.

---

# Part M: Testing

| Level | Kya test ho |
|---|---|
| Unit | thresholds, transitions, eligibility, hotspot score, ETA |
| Integration | auth, validation, ownership, uploads, concurrency |
| E2E | volunteer path, team path, heat path |
| Manual | real phone photo, location denied, slow network |

Tests kabhi production database se connect na hon.

---

# Part N: Demo and Pitch

## N1. Demo script

1. Problem ek line mein.
2. Phone se kachre ki photo aur location report.
3. Doosre account se claim.
4. After photo ke saath done.
5. Pehle account par proof.
6. Heat simulate karke warning aur paani/shade points (batao ke simulated hai).
7. Gemini se recyclables.
8. Agar bana ho to team assignment aur verification.

## N2. Pitch outline

| Slide | Content |
|---|---|
| 1 | Problem: kachra aur heat |
| 2 | Solution aur teen core actions |
| 3 | Live demo |
| 4 | Gemini bonus |
| 5 | Architecture |
| 6 | Aage ka plan |

## N3. Risks

| Risk | Bachao |
|---|---|
| Scope bohot bara | P0 pehle, gate follow karo |
| Venue internet | Demo video record karo |
| December mein heat nahi | Simulate mode |
| Gemini quota ya failure | Core flow AI par depend na kare |
| Fake water points | Demo data ko demo label karo |
| Pre-written code rule | Organizer se confirm karo |

---

# Part O: Definition of Done

## P0
- [ ] Report with photo and location
- [ ] Claim, release, done
- [ ] Double claim blocked
- [ ] Heat warning with water and shade points
- [ ] Seed, golden path test, deployment

## P1
- [ ] Recyclable detection
- [ ] Refresh and logout
- [ ] Duplicate suggestions
- [ ] Public map and OpenAPI

## P2
- [ ] Teams, vehicles, zones, assignment
- [ ] Verification and rework
- [ ] Comments, reviews, notifications, audit
- [ ] Hotspots, ETA, analytics, AI extras
- [ ] Hardening and backup runbook
