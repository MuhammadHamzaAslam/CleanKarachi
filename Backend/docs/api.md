# Saaf Karachi API

Everything the backend implements today, plan phases SK-1 to SK-7. The same API as an OpenAPI 3.1 file: [openapi.json](openapi.json). `tests/unit/docs.test.js` fails if a route, error code or environment variable is missing here or in the README.

## Conventions

- Base path: `/api/v1`. Only `/health` and `/ready` are outside it.
- Private routes need `Authorization: Bearer <accessToken>`. Access tokens last 15 minutes; `POST /auth/refresh` gives a new one.
- Send JSON, except where a route says `multipart/form-data`.
- Unknown fields are ignored. Fields such as `role`, `status` or `citizenId` therefore have no effect.
- Every response has an `X-Request-Id` header, which also appears in the server log.
- Positions are `lat` and `lng` numbers. `radiusM` is 1 to 10000, default 2000.
- Lists take `page` (1 to 100, default 1) and `limit` (1 to 50, default 20).

Success:

```json
{ "success": true, "data": [], "meta": { "page": 1, "limit": 20, "hasMore": false } }
```

`meta` is present only for lists. Failure:

```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Request validation failed", "details": [{ "path": ["email"], "message": "Invalid email address", "code": "invalid_format" }] } }
```

### Access

| Name    | Meaning                                                             |
| ------- | ------------------------------------------------------------------- |
| Public  | No token needed                                                     |
| Any     | Any signed-in, active user                                          |
| Citizen | Signed-in user with role `CITIZEN`; other roles get 403 `FORBIDDEN` |
| Admin   | Signed-in user with role `ADMIN`; other roles get 403 `FORBIDDEN`   |

### Error codes

| HTTP | Code                  | When                                                                                   |
| ---- | --------------------- | -------------------------------------------------------------------------------------- |
| 400  | `VALIDATION_ERROR`    | A field is missing or wrong, or the body is malformed                                  |
| 401  | `UNAUTHENTICATED`     | No token, or it is invalid or expired, or the account is not active                    |
| 401  | `INVALID_CREDENTIALS` | Login failed; the reason is deliberately not given                                     |
| 403  | `FORBIDDEN`           | The role may not do this                                                               |
| 404  | `NOT_FOUND`           | It does not exist, or it belongs to someone else                                       |
| 409  | `EMAIL_TAKEN`         | An account with this email exists                                                      |
| 409  | `JOB_ALREADY_CLAIMED` | Someone holds an active claim, possibly the caller                                     |
| 409  | `CLAIM_LIMIT_REACHED` | The caller already holds 3 active claims                                               |
| 409  | `JOB_NOT_CLAIMABLE`   | Hazardous and pickup jobs are not for volunteers                                       |
| 409  | `INVALID_TRANSITION`  | The job's state, or the caller's lack of an active claim, does not allow the action    |
| 413  | `FILE_TOO_LARGE`      | A photo is over 5 MB, or a JSON body over 2 MB                                         |
| 415  | `UNSUPPORTED_MEDIA`   | A photo is not a valid JPEG, PNG or WebP                                               |
| 429  | `RATE_LIMITED`        | Too many requests; see the `Retry-After` header                                        |
| 502  | `AI_UNAVAILABLE`      | The AI provider is not configured, failed, timed out or gave an unusable answer        |
| 500  | `INTERNAL_ERROR` | Unexpected failure, including a photo storage outage                                   |

### Rate limits

Each window is 15 minutes. Counters live in the server process.

| Limit | Applies to                                                  |
| ----- | ----------------------------------------------------------- |
| 1000  | All requests from one IP address, except the health routes  |
| 10    | Registrations from one IP address                           |
| 10    | Logins from one IP address                                  |
| 100   | Token refreshes from one IP address                         |
| 20    | Photo uploads by one user: reports and proofs together      |
| 10    | AI calls by one user                                        |

## Health

### `GET /health`

Public. 200 while the process runs. Says nothing about the database.

### `GET /ready`

Public. 200 with `"status": "ready"` when MongoDB is connected, otherwise 503 with `"status": "not_ready"`.

## Auth

### `POST /api/v1/auth/register`

Public. Creates a `CITIZEN`; there is no way to register as staff.

| Field      | Rule                                    |
| ---------- | --------------------------------------- |
| `name`     | 2 to 80 characters                      |
| `email`    | Valid email; stored in lower case       |
| `password` | At least 8 characters, at most 72 bytes |
| `language` | `roman-ur` (default) or `en`            |

201:

```json
{ "success": true, "data": { "accessToken": "<jwt>", "refreshToken": "<token>", "user": { "id": "6b2d86c97e65bf88a1c70d9b", "name": "Ali", "email": "ali@example.com", "role": "CITIZEN", "language": "roman-ur" } } }
```

Errors: `EMAIL_TAKEN`.

### `POST /api/v1/auth/login`

Public. Body: `email`, `password`. 200 with the same data as register. Errors: `INVALID_CREDENTIALS`.

### `POST /api/v1/auth/refresh`

Public. Body: `refreshToken`. 200 with a new pair; the old refresh token stops working.

```json
{ "success": true, "data": { "accessToken": "<jwt>", "refreshToken": "<token>" } }
```

- A refresh token works once and lasts 30 days. Store the new one before using it.
- If a used token comes back, the whole login ends, including the newest token, because the old one may have been stolen. So never send the same token twice in parallel: browser tabs must take turns.
- Every invalid token gives `UNAUTHENTICATED`. The user then has to log in.

### `POST /api/v1/auth/logout`

Any. Body: `refreshToken`. Ends this login; other devices stay signed in. 200 with `"data": null`, also for a token that is unknown, already ended or someone else's, which then changes nothing. The access token works until it expires, so the client must delete both.

### `GET /api/v1/auth/me`

Any. `data` is the `user` object.

## Reports

A report is a "request" in the API. Each one also creates one job that volunteers can claim.

### `POST /api/v1/requests`

Citizen. `multipart/form-data`.

| Field             | Rule                                                                              |
| ----------------- | --------------------------------------------------------------------------------- |
| `photos`          | 1 to 3 files, JPEG, PNG or WebP, 5 MB each                                        |
| `type`            | `GARBAGE_REPORT`                                                                  |
| `category`        | `HOUSEHOLD`, `CONSTRUCTION`, `ORGANIC`, `RECYCLABLE`, `HAZARDOUS` or `OTHER`      |
| `description`     | 1 to 500 characters                                                               |
| `address`         | Optional, at most 200 characters                                                  |
| `lat`, `lng`      | Position                                                                          |
| `clientRequestId` | A UUID chosen by the client. Keep it when retrying                                |
| `recyclables`     | Optional. JSON text: the `items` from `/ai/recyclables`, at most 20                |

201 for a new report. Repeating a `clientRequestId` returns the first report with 200, so a retry never creates a second one.

```json
{ "success": true, "data": { "requestId": "6b2d8b9a2d34c744b5841894", "jobId": "6b2d8b9a2d34c744b5841895", "status": "SUBMITTED" } }
```

Photos are re-encoded, which removes EXIF and GPS data.

### `GET /api/v1/requests/mine`

Citizen. The caller's reports, newest first. Takes `page` and `limit`. Each item has `id`, `type`, `category`, `address`, `status`, the first photo in `photos`, `job.status` and `createdAt`.

### `GET /api/v1/requests/duplicates`

Citizen. Needs `lat`, `lng` and `category`. Up to 5 unresolved reports of that category within 100 meters from the last 72 hours, nearest first. The caller's own reports are included.

```json
{ "success": true, "data": [{ "jobId": "6b2d8b9a2d34c744b5841895", "category": "HOUSEHOLD", "distanceM": 40, "createdAt": "2026-12-25T09:00:00.000Z", "status": "OPEN", "photoUrl": "https://res.cloudinary.com/..." }] }
```

`status` is the job's. A `CLAIMED` job of someone else cannot be opened with `GET /jobs/:id`. This is only a suggestion: nothing is merged, and a new report is never blocked.

### `GET /api/v1/requests/:id`

Citizen, own reports only; any other id returns 404.

```json
{
  "success": true,
  "data": {
    "id": "6b2d8b9a2d34c744b5841894",
    "type": "GARBAGE_REPORT",
    "category": "HOUSEHOLD",
    "description": "Gali ke corner par kachra",
    "address": "Block 13, Gulshan",
    "location": { "lng": 67.11, "lat": 24.93 },
    "status": "RESOLVED",
    "photos": [{ "url": "https://res.cloudinary.com/..." }],
    "recyclables": [],
    "rejectionReason": null,
    "createdAt": "2026-12-25T09:00:00.000Z",
    "job": {
      "id": "6b2d8b9a2d34c744b5841895",
      "status": "DONE",
      "claimedAt": "2026-12-25T09:40:00.000Z",
      "completedAt": "2026-12-25T10:30:00.000Z",
      "afterPhotos": [{ "url": "https://res.cloudinary.com/..." }]
    }
  }
}
```

The volunteer's identity is never included.

## Jobs

Job routes return this summary. `distanceM` appears only in nearby lists; `completedAt` and `afterPhotos` only on finished jobs; `address` only if the reporter gave one. The reporter's identity is never included.

```json
{
  "id": "6b2d8b9a2d34c744b5841895",
  "status": "OPEN",
  "kind": "GARBAGE_REPORT",
  "category": "HOUSEHOLD",
  "priority": "MEDIUM",
  "description": "Gali ke corner par kachra",
  "address": "Block 13, Gulshan",
  "location": { "lng": 67.11, "lat": 24.93 },
  "distanceM": 420,
  "photos": [{ "url": "https://res.cloudinary.com/..." }],
  "claimable": true,
  "claimedByMe": false,
  "claimExpiresAt": null,
  "createdAt": "2026-12-25T09:00:00.000Z"
}
```

### `GET /api/v1/jobs/nearby`

Citizen. Needs `lat` and `lng`; takes `radiusM`, `page` and `limit`. Nearest first. Lists open garbage jobs and those whose claim expired. Hazardous jobs are listed with `claimable: false`.

### `GET /api/v1/jobs/claimed`

Citizen. The caller's jobs, latest first. `status` is `CLAIMED` (default, active claims only) or `DONE`. Takes `page` and `limit`.

### `GET /api/v1/jobs/:id`

Citizen. Visible are available garbage jobs, and the caller's own claimed and finished jobs. Everything else returns 404.

### `POST /api/v1/jobs/:id/claim`

Citizen. Takes the job for 24 hours. Of several parallel claims, one succeeds. Errors: `JOB_ALREADY_CLAIMED`, `CLAIM_LIMIT_REACHED`, `JOB_NOT_CLAIMABLE`, `INVALID_TRANSITION`.

### `POST /api/v1/jobs/:id/release`

Citizen holding an active claim. The job becomes `OPEN` again. Errors: `INVALID_TRANSITION`.

### `POST /api/v1/jobs/:id/done`

Citizen holding an active claim. `multipart/form-data` with `photos`, 1 to 3 pictures of the clean spot. The job becomes `DONE` and its report `RESOLVED`. Errors: `INVALID_TRANSITION`, also when repeated.

## Heat and places

### `GET /api/v1/heat`

Public. Needs `lat` and `lng`.

```json
{
  "success": true,
  "data": {
    "level": "DANGER",
    "feelsLikeC": 43,
    "simulated": true,
    "advice": ["Paani piyen", "Dhoop se bachein"],
    "places": [
      {
        "id": "5eed00000000000000000001",
        "name": "Demo Water Point 1, Gulshan-e-Iqbal",
        "type": "WATER",
        "address": "Sample data, Gulshan-e-Iqbal",
        "location": { "lng": 67.1115, "lat": 24.9325 },
        "distanceM": 317,
        "isDemo": true
      }
    ]
  }
}
```

| Level     | "Feels like" temperature                       |
| --------- | ---------------------------------------------- |
| `NORMAL`  | Below 38°C                                     |
| `CAUTION` | 38°C to below 42°C                             |
| `DANGER`  | 42°C and above                                 |
| `UNKNOWN` | Weather unavailable; `feelsLikeC` is then null |

These are demo thresholds, not medical advice. `places` holds up to 20 water and shade points within 2 km.

- The temperature comes from Open-Meteo. Positions are rounded to about 1 km first, and answers are reused for 10 minutes.
- If Open-Meteo fails or takes over 5 seconds, the response is still 200, with level `UNKNOWN` and the places.
- `simulate=NORMAL|CAUTION|DANGER` returns a sample temperature with `simulated: true`, but only when the server runs with `DEMO_MODE=true`. Otherwise it is ignored.

### `GET /api/v1/places/nearby`

Public. Needs `lat` and `lng`; takes `radiusM`, `page`, `limit` and `type=WATER|SHADE`. Active water and shade points in the shape shown above, nearest first.

### `GET /api/v1/map/public`

Public. Needs `lat` and `lng`; takes `radiusM`. The nearest 100 garbage points (open or claimed) and the nearest 100 active water and shade points. No pages.

```json
{
  "success": true,
  "data": {
    "points": [
      { "id": "6b2d8b9a2d34c744b5841895", "kind": "JOB", "location": { "lng": 67.11, "lat": 24.93 }, "status": "OPEN", "category": "HOUSEHOLD" },
      { "id": "5eed00000000000000000001", "kind": "WATER", "location": { "lng": 67.1115, "lat": 24.9325 }, "name": "Demo Water Point 1, Gulshan-e-Iqbal", "isDemo": true }
    ]
  }
}
```

`kind` is `JOB`, `WATER` or `SHADE`. Photos, descriptions, addresses, times and people are never included. The position of a garbage point is exact: the plan sets no masking.

## Recyclables

### `POST /api/v1/ai/recyclables`

Citizen. `multipart/form-data` with one image in `photo`. Works before a report exists, and stores nothing.

```json
{ "success": true, "data": { "items": [{ "name": "Bottle", "material": "PLASTIC", "recyclable": true, "tip": "Dho kar alag rakhein" }] } }
```

- `material` is `PLASTIC`, `PAPER`, `GLASS`, `METAL`, `ORGANIC` or `OTHER`. `items` may be empty and holds at most 20.
- Label it as an AI suggestion. It changes no status, category or permission.
- Google Gemini receives the picture, without its GPS data, and nothing about the user.
- `AI_UNAVAILABLE` comes after 15 seconds at the latest. Reporting never depends on this route.

## Places for admins

A place has this shape; `address` is left out if there is none:

```json
{
  "id": "6b2d8b9a2d34c744b5841896",
  "name": "Water Point",
  "type": "WATER",
  "address": "Block 13, Gulshan",
  "location": { "lng": 67.11, "lat": 24.93 },
  "isActive": true,
  "isDemo": false,
  "createdAt": "2026-12-25T09:00:00.000Z",
  "updatedAt": "2026-12-25T09:00:00.000Z"
}
```

| Field      | Rule                                                                  |
| ---------- | --------------------------------------------------------------------- |
| `name`     | 1 to 120 characters                                                   |
| `type`     | `WATER`, `SHADE`, `GARBAGE_POINT` or `DUSTBIN`                        |
| `location` | `lng` and `lat` as JSON numbers, always both                          |
| `address`  | Optional, at most 200 characters; empty or null means none            |
| `isActive` | Optional, default true. False hides the place from everyone but admins |
| `isDemo`   | Optional, default false. Marks sample data                            |

Changes are public at once.

### `GET /api/v1/admin/places`

Admin. All places, newest first, inactive ones included. Takes `type`, `page` and `limit`.

### `POST /api/v1/admin/places`

Admin. JSON body with the fields above. 201 with the place.

### `PATCH /api/v1/admin/places/:id`

Admin. Any of the fields above, at least one. 200 with the place.

### `DELETE /api/v1/admin/places/:id`

Admin. Deletes for good; 200 with `"data": null`. To hide a place for a while, set `isActive` to false.

## From report to clean street

| Step              | Call                      | Job       | Report      |
| ----------------- | ------------------------- | --------- | ----------- |
| Citizen reports   | `POST /requests`          | `OPEN`    | `SUBMITTED` |
| Volunteer claims  | `POST /jobs/:id/claim`    | `CLAIMED` | `SUBMITTED` |
| Volunteer gives up | `POST /jobs/:id/release` | `OPEN`    | `SUBMITTED` |
| 24 hours pass     | none                      | claimable | `SUBMITTED` |
| Volunteer finishes | `POST /jobs/:id/done`    | `DONE`    | `RESOLVED`  |

Every change of status is stored in the `histories` collection.
