# Production readiness, release and rollback

Status on 25 December 2026: **the code is ready for a first controlled release; no release has happened.** The backend goes to [Google Cloud Run](deploy-google-cloud.md); nothing about the real service is verified yet.

## Readiness

### Verified by running it

| Area               | Evidence                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Golden path        | `tests/e2e/report-to-done.test.js` runs the real server process and checks the stored data                                |
| Heat and places    | `tests/e2e/heat-places.test.js`, including timeout, outage, bad answers and recovery                                      |
| Access             | Every private route refuses guests, staff and strangers                                                                   |
| Configuration      | A production start with unsafe settings is refused; messages never contain values                                         |
| Approval           | An unapproved production start stops before it touches the database                                                       |
| Shutdown           | On `SIGTERM`, running requests finish and the process exits with 0. Data survives the restart                             |
| Health             | `/health` and `/ready` answer even after the rate limit is reached                                                        |
| Logs               | No passwords, tokens, emails or coordinates. Unexpected errors are logged with their code location, without their message |
| Rollback           | See [Rollback](#rollback): new version, old version and new version again on the same data                                |
| Dependencies       | `npm audit` reported 0 vulnerabilities                                                                                    |

### Not verified

- The hosting platform, its proxy count, HTTPS and environment settings.
- Real Cloudinary, Open-Meteo, Gemini and Atlas. Tests use fakes and a local MongoDB.
- Atlas backups. Check in Atlas whether your plan has any.
- Behaviour under load, and the app on a real phone against a deployed server.

### Fixed while preparing this

| Gap                                                                                      | Fix                                             |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Behind a proxy, all visitors would have shared one rate limit                            | `TRUST_PROXY_HOPS`                              |
| Host health checks counted against the rate limit and could have received 429            | Health routes come before the limiter           |
| A release would have cut off running uploads                                             | Graceful shutdown, at most 25 seconds           |
| If the port was taken, the server printed that it was running                            | Startup now fails with the reason               |
| Unexpected errors left no trace in the log                                               | They are logged, without user data              |

### Open risks

| Risk                                                                                                                                                                                          | What to do                                                                                      |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 1000 requests per IP address in 15 minutes. People on one Wi-Fi or mobile network share an address. The project owner chose this number; the plan has none | Watch for 429 in the log during a large demo. The value is in `src/app.js` |
| Rate limits and the weather cache live in memory                                                                                                                                              | Run one instance. The plan adds Redis later                                                     |
| Files uploaded just before a crash can stay in Cloudinary without a record                                                                                                                    | Accept for now; the plan defines no cleanup job                                                 |
| An access token stays valid for up to 15 minutes after logout | Suspending the account ends access at once |
| Access tokens last 15 minutes since SK-7. A frontend that does not call `/auth/refresh` signs people out that often | Release the frontend with refresh support (FE-7-2) together with this backend |
| `DEMO_MODE=true` lets anyone request simulated heat                                                                                                                                           | It is always marked as simulated. Turn it off after the demo                                    |

## Release

There is no automatic deployment: the repository has no CI/CD configuration. A person releases, by running `deploy/cloud-run.sh` and confirming its summary, which approves exactly that commit. These steps always need the project owner's explicit approval:

- the production start of a new commit, or of an old one in a rollback
- changing production settings or secrets
- anything that changes or deletes production data

### How approval is enforced

With `NODE_ENV=production`, `src/server.js` starts only if

1. the settings pass the production check,
2. `RELEASE_APPROVED_COMMIT` holds the full hash of exactly the commit that is running, and
3. no tracked file differs from that commit.

Otherwise it exits before touching the database. The setting lives on the host, so only people who can change host settings can approve; nothing a client sends plays a part. The approval names one commit, so the next one needs a new approval. Keep the setting after the release, because every restart checks it.

The commit is read from git. If the host deploys files without git history, set `RELEASE_COMMIT` to the full hash the host reports for the deployment. Do not type it in once and forget it: it must follow each deployment.

The gate cannot know who changed the setting or whether the tests passed. Record that with the checklist below. Anyone with host access could also run without `NODE_ENV=production`; keep that access small.

### Before

- [ ] `npm run lint` and `npm test` pass on the exact commit. Keep the output.
- [ ] The commit is pushed, and `git status` is clean.
- [ ] Production has its own database and its own secrets, not those from a laptop.
- [ ] Atlas allows the host's address, and the database user can write only to this database.
- [ ] The host uses Node.js 22 or newer, root folder `Backend`, install `npm ci`, start `npm start`, health check `/ready`.
- [ ] `TRUST_PROXY_HOPS` matches the host, usually `1`.
- [ ] `CORS_ORIGINS` is the frontend's https address, and the frontend's `VITE_API_BASE_URL` is this server's https address ending in `/api/v1`.
- [ ] The commit that runs now is written down, for a rollback.
- [ ] Owner approval is recorded: who, when, which commit.
- [ ] `RELEASE_APPROVED_COMMIT` is set to that commit. `npm run check:production` on the host prints `A production start would be allowed.`

### After

Replace the address and check in this order. Stop and roll back if one fails.

```bash
curl https://<server>/ready
curl "https://<server>/api/v1/heat?lat=24.93&lng=67.11"
curl -i https://<server>/api/v1/auth/me
```

- [ ] `/ready` says `ready`.
- [ ] `/heat` returns a level other than `UNKNOWN`, which proves that Open-Meteo is reachable.
- [ ] `/auth/me` returns 401 `UNAUTHENTICATED`.
- [ ] With two test accounts on the deployed frontend: report, claim, proof, and the reporter sees the result. This is the plan's gate for P0.
- [ ] Two devices on different networks do not share a rate limit. The `RateLimit` response header shows how many requests remain.
- [ ] The host log shows no `Unexpected error` for 15 minutes.

### Sample places in production

The seed refuses to run in production, as the plan requires. The plan also needs sample places for the demo. Adding them to a deployed database means running the seed from a laptop with that connection string, `NODE_ENV=development` and `DEMO_MODE=true`. That writes to production data, so it needs approval. It only adds missing places.

## Rollback

Roll back when `/ready` fails after a release, when reports, claims or logins fail, or when private data is exposed. The project owner decides; if private data is exposed, stop the server first and decide afterwards.

1. Write down the time, the commit and the symptom. Save the host log.
2. Set `RELEASE_APPROVED_COMMIT` to the last good commit.
3. Deploy that commit with the host's own rollback or redeploy function.
4. Restore any setting that changed with the release.
5. Run the checks under [After](#after). `/heat` returns 404 in versions before SK-5.
6. If the old version fails too, the cause is outside the code: check the Atlas, Cloudinary and host status pages.

### What a rollback does to the data

| Part             | Effect                                                                                                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database schema  | There are no migrations. Startup only adds missing collections and indexes, and never removes any                                                                            |
| Going back       | Verified from the SK-6 code to `914ab6e` (SK-4): the old version signed in the same user and claimed a report made by the new one                                            |
| Going forward    | Verified afterwards: the new version finished that job, and the places were still there                                                                                      |
| New data         | Kept. A rollback of the code never restores or removes data                                                                                                                  |
| Secrets          | A changed `JWT_ACCESS_SECRET` or `JWT_REFRESH_SECRET` signs everyone out. Nothing else is lost                                                                                                       |
| Cloudinary       | Photo addresses are stored in full, so switching accounts does not move old photos. Keep the old account                                                                     |

Limits:

- `914ab6e` and earlier have no approval gate, no production check and no `TRUST_PROXY_HOPS`. Rolling back to them brings those gaps back, so do it only for a short time.
- Never go back beyond `dd7b529` (SK-4-3) while volunteers hold claims: older code does not maintain the claim counter, and volunteers could then be wrongly refused.
- Wrong or lost data can only come back from a database backup, which replaces everything written since. Decide that separately from the code rollback.

### A future change of schema or index

A new unique index stops the server from starting if existing data breaks it, so look for duplicates first. Add fields as optional, release the code that reads them, and remove old fields only in a later release. Then the previous version always keeps working.
