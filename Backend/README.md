# Saaf Karachi — Backend

Express API with MongoDB. It is plain JavaScript (CommonJS), so there is no build step and no typecheck.

- [API reference](docs/api.md), and the same as an [OpenAPI 3.1 file](docs/openapi.json) for tools
- [Production readiness, release and rollback](docs/production.md)
- [Deploy to Google Cloud Run](docs/deploy-google-cloud.md)
- Task reports: `docs/reports/`

## Run it locally

You need Node.js 22 or newer, a MongoDB **replica set** and a Cloudinary account.

1. Install:

   ```bash
   cd Backend
   npm ci
   ```

2. Create `.env` and fill it in, see [Environment](#environment):

   ```bash
   cp .env.example .env
   ```

   Print a random value for each JWT secret:

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

3. Optional: add 20 sample water and shade points. Needs `DEMO_MODE=true` in `.env`:

   ```bash
   npm run seed
   ```

4. Start, and restart on every change:

   ```bash
   npm run dev
   ```

5. Check it:

   ```bash
   curl http://localhost:4000/ready
   curl "http://localhost:4000/api/v1/heat?lat=24.93&lng=67.11"
   ```

   `/ready` must answer `"status":"ready"`.

### MongoDB

Reports and claims use transactions, which need a replica set. MongoDB Atlas is one already, including the free tier: create a database user, allow your IP address under Network Access, and copy the connection string. A plain local `mongod` starts the server but fails on the first report. To use a local one:

```bash
mongod --replSet rs0 --dbpath <folder>
mongosh --eval "rs.initiate()"
```

Then use `MONGODB_URI=mongodb://127.0.0.1:27017/saaf-karachi?replicaSet=rs0`. Use a separate database for development. Never point a laptop at the production one.

## Commands

| Command        | What it does                                              |
| -------------- | --------------------------------------------------------- |
| `npm run dev`  | Starts the server and restarts it on changes              |
| `npm start`    | Starts the server                                         |
| `npm run seed` | Adds missing sample places; refused in production         |
| `npm run lint` | ESLint                                                    |
| `npm run openapi` | Rewrites `docs/openapi.json`; run it after changing a route |
| `npm run check:production` | Tells whether a production start would be allowed; starts nothing |
| `npm test`     | All tests                                                 |

### Tests

`npm test` starts its own temporary MongoDB and never uses the database in `.env`. The first run downloads MongoDB. Cloudinary, Open-Meteo and Gemini are replaced by fakes.

| Folder              | What it covers                                                   |
| ------------------- | ---------------------------------------------------------------- |
| `tests/unit`        | Rules, schemas and adapters                                      |
| `tests/integration` | The API and the database                                         |
| `tests/e2e`         | The real server process: report to done, heat, places, AI outage |

One file: `node --test tests/e2e/report-to-done.test.js`. A faster full run: `node --test --test-concurrency=4 "tests/**/*.test.js"`.

## Environment

The server reads `.env` or real environment variables, which win. It refuses to start if a required value is missing or a value is invalid. With `NODE_ENV=production` it also refuses unsafe settings and unapproved commits. Never commit `.env`.

| Variable                | Required | Default                                       | Purpose                                                       |
| ----------------------- | -------- | --------------------------------------------- | ------------------------------------------------------------- |
| `NODE_ENV`              | No       | `development`                                 | `development`, `test` or `production`                         |
| `PORT`                  | No       | `4000`                                        | HTTP port                                                     |
| `TRUST_PROXY_HOPS`      | No       | `0`                                           | Number of proxies in front of the server; most hosts need `1` |
| `MONGODB_URI`           | Yes      |                                               | Connection string of a replica set                            |
| `JWT_ACCESS_SECRET`     | Yes      |                                               | Signs access tokens                                           |
| `JWT_REFRESH_SECRET`    | Yes      |                                               | Protects stored refresh tokens; changing it ends all sessions |
| `CORS_ORIGINS`          | No       | `http://localhost:8081,http://localhost:5173` | Frontend addresses, separated by commas, no trailing slash    |
| `CLOUDINARY_CLOUD_NAME` | Reports  |                                               | Without the three Cloudinary values, photo uploads return 500 |
| `CLOUDINARY_API_KEY`    | Reports  |                                               |                                                               |
| `CLOUDINARY_API_SECRET` | Reports  |                                               |                                                               |
| `DEMO_MODE`             | No       | `false`                                       | Allows `simulate` on `/heat`, and the seed                    |
| `RELEASE_APPROVED_COMMIT` | Production |                                             | The commit that may run, see [releases](docs/production.md)   |
| `RELEASE_COMMIT`        | No       |                                               | Only for hosts that deploy without git history                |
| `GEMINI_API_KEY`        | AI       |                                               | From Google AI Studio. Without both Gemini values, `/ai/recyclables` returns 502 and everything else works |
| `GEMINI_MODEL`          | AI       |                                               | Id of a Gemini model that reads images and returns JSON       |
| `EMAIL_PROVIDER_KEY`    | No       |                                               | Not used yet                                                  |

## When something fails

| Symptom                                      | Likely cause                                                                |
| -------------------------------------------- | --------------------------------------------------------------------------- |
| `Invalid environment configuration` at start | The message names the variable                                              |
| Start hangs, then a server selection error   | Atlas does not allow your IP address, or the connection string is wrong     |
| Reports return 500                           | Cloudinary values are wrong, or MongoDB is not a replica set                |
| The browser shows a CORS error               | The frontend address is not in `CORS_ORIGINS` (with the final S)            |
| 429 `RATE_LIMITED` while testing             | A limit was reached; restarting the server resets the counters              |
| `/ai/recyclables` returns 502                | A Gemini value is missing or wrong, or the quota is used up; the log shows `providerStatus` |
| Everyone is signed out after 15 minutes      | The app does not use `POST /auth/refresh` yet                               |
| `/heat` always says `UNKNOWN`                | The server cannot reach `api.open-meteo.com`                                |

## Admin accounts

`/admin/places` needs a user with role `ADMIN`. Registration only creates citizens and staff invitations are P2, so for now a person with database access changes `role` to `ADMIN` in the `users` collection of an account that registered normally.

## Code layout

`route -> controller -> service -> model`. Services hold the rules, `src/adapters` holds everything that talks to another company's API, and a module uses another module through its service.
