# Saaf Karachi Frontend — Execution Phases & Detailed Task Prompts

> Version 1.0 · Frontend-only · React, TypeScript, Vite, TanStack Query, React Router
> Source of truth: `docs/saaf-karachi-frontend-plan.md`; backend contracts: `docs/saaf-karachi-backend-plan.md` (v3 Locked).
> Execution conventions mirror `SAAF_KARACHI_BACKEND_EXECUTION_TASK_PROMPTS.md`.
> This is an execution plan, not blanket permission to implement, commit, push or deploy. User approves each phase/task/queue first.

## 1. Authority and locked context

- `saaf-karachi-backend-plan.md` owns roles, permissions, fields, endpoints, response envelopes, status machines, priorities and business rules.
- `saaf-karachi-frontend-plan.md` owns frontend platform, architecture, routes, screens, design system, client behavior and UI acceptance.
- This execution file owns sequencing, task boundaries, execution prompts, gates and reporting conventions.
- The frontend is a mobile-first responsive web app: React + TypeScript + Vite. It is not a React Native/Expo application.
- Do not silently reconcile conflicts between frontend plan, backend plan, generated API docs and repository. Record evidence and stop for a decision.
- Implement only the assigned `TASK FE-*` block. No feature creep, unrelated refactor, backend work, commit, push or deploy unless explicitly approved in the same turn.
- Backend is the authority for permissions and business rules. Frontend guards are UX only; never treat them as security boundaries.
- Roles: `CITIZEN`, `TEAM_HEAD`, `SUPERVISOR`, `ADMIN`. Volunteer is a CITIZEN capability, not a separate role.
- Never send client-controlled `userId`, `role`, `teamId` or protected status fields as actor authority.
- Citizen private requests are owner-only. A foreign resource must render the backend's generic not-found behavior.
- Use `/api/v1`, backend success/error envelopes and exact frozen request/response contracts.
- Use `lat/lng` objects in frontend domain code. Convert GeoJSON `[lng, lat]` only at the API/schema boundary; Leaflet uses `[lat, lng]`.
- No heat-level, claim eligibility, claim-limit, job transition, team ranking or permission logic duplicated in the client. Display server decisions.
- A report uses one stable `clientRequestId` for all retries of that draft. Never create duplicate requests by retrying with a new id.
- Claim, release and done mutations are not optimistic. Server response decides the final state.
- P0 is the submission-critical golden path. P1 starts only after deployed P0 passes. P2 routes are not registered when `VITE_FEATURE_P2=false`.
- AI is optional and must never block P0. AI suggestions are visibly labeled and user-confirmed; never auto-submit.
- Map failure must not make the equivalent list unusable. Map/list must have accessible alternatives.
- Location permission is requested only after a user action or when permission is already granted. Karachi map center is a visual default, never a claimed user location.
- New ideas go to `docs/backlog.md`; no P2 before P0 golden path passes.

## 2. Global engineering rules

1. Read the complete frontend plan sections and assigned task prompt before editing.
2. Read the relevant backend plan sections and verify the endpoint contract before wiring a feature.
3. Inspect git status, current branch, package scripts, lockfile and existing patterns; preserve all unrelated user changes.
4. Do not replace the user's stack or introduce a second app architecture. Use React, strict TypeScript and Vite.
5. Use React Router for navigation, TanStack Query for server state, React Hook Form + Zod for forms, Tailwind + CSS variables for styling, Leaflet/react-leaflet for maps, lucide-react for icons.
6. No global state library. Session/user and language use their small providers; server state belongs in TanStack Query; form state belongs in React Hook Form.
7. No `fetch` or raw HTTP calls in components/screens. Feature `api.ts` performs HTTP and Zod parsing; `hooks.ts` owns query keys, mutations and invalidation.
8. Shared code must not import feature code. A feature must not import another feature's internals; use its public `index.ts`.
9. Use strict inferred types from Zod schemas. Avoid `any`, unsafe casts and duplicate hand-written type definitions.
10. Every screen that reads data must implement loading, empty, error and success states. Every action button must perform a real, scoped action.
11. Never ship placeholder screens, fake success, dead buttons, hardcoded demo records or MSW handlers in production.
12. Keep all P1/P2 features behind the correct feature flag. Flag-off means route is not registered, not merely hidden in navigation.
13. `VITE_*` values are public. Never put Gemini, Cloudinary, JWT signing, database or other private secrets in frontend env.
14. Use exact backend API error codes. Mutations do not auto-retry; show a safe retry action and preserve form values.
15. GET retry: network/5xx only, maximum two retries; do not retry 4xx. Do not claim realtime updates; backend has no socket contract.
16. Uploads use `FormData`; never manually set multipart `Content-Type`. Preserve photos and form values on recoverable failure.
17. Compress images according to the frontend plan; revoke every object URL on removal/unmount. Backend remains responsible for authoritative MIME/size/EXIF validation.
18. Do not persist photos or precise last-known location in session/local storage. Report draft text may use sessionStorage as specified.
19. Do not log tokens, email addresses, precise coordinates, private media URLs or sensitive user content.
20. Never use `dangerouslySetInnerHTML` for user or AI text. External links use `rel="noopener noreferrer"`.
21. Do not infer or expose private reporter, volunteer or team data from public responses.
22. Keep keyboard, screen-reader, focus, contrast, reduced-motion and 200% zoom behavior in scope.
23. Use 360px as the minimum acceptance width. Touch targets are at least 48px.
24. Test with deterministic fixtures and MSW only in tests/local development. E2E must use an isolated backend test environment, never production data.
25. Never weaken, skip or delete tests to obtain green status. Missing test infrastructure is BLOCKED, not PASS.
26. Run focused tests, then available typecheck, lint, test, build and E2E commands. Record exact commands and exit codes.
27. Do not claim camera, GPS, device, accessibility, E2E or deployment verification unless actually performed.
28. Do not change backend contracts in a frontend task. If a contract gap is found, stop and report the exact gap for backend-plan approval.
29. No production data mutation, commit, push, deploy or DNS/environment change without explicit same-turn approval.
30. Stop at task boundary. Report files, behavior, evidence, tests, acceptance, blockers, deferred items and handoff.

## 3. Master prompt — paste with every task

```text
You are a senior React + TypeScript frontend engineer implementing Saaf Karachi.
Read docs/saaf-karachi-frontend-plan.md, docs/saaf-karachi-backend-plan.md and this execution file.
The backend plan owns API contracts, roles, permissions, fields and status machines.
The frontend plan owns screens, UI behavior, architecture and design.
Implement ONLY the assigned TASK FE-* block. Do not invent routes, endpoints, fields, roles, statuses or behavior.
Inspect repository state, package scripts and existing conventions before editing; preserve user changes.
Use React + strict TypeScript + Vite, React Router, TanStack Query, React Hook Form + Zod, Tailwind/CSS variables and the planned map/test stack.
No fetch in components. Feature api.ts performs HTTP + Zod parsing; hooks.ts owns query keys, mutations and invalidation.
Every data screen needs loading, empty, error and success states. Every button must do real work.
Mobile-first at 360px. Preserve keyboard, screen-reader, contrast and focus behavior.
Do not duplicate backend business rules. Do not send actor identity/role/team/status as authority.
No placeholder UI, fake production data, dead buttons, unapproved contract changes, commit, push or deploy.
Add focused unit/component tests and E2E coverage where relevant. Do not weaken existing tests.
Run available typecheck, lint, tests, build and E2E; report exact commands and exit codes. Unrun = NOT RUN.
If a contract is missing, differs, or is ambiguous, stop and report evidence rather than guessing.
Finish with exact files, behavior, tests, acceptance checklist, manual checks, blockers, deferred work and handoff.
```

## 4. Kickoff prompt

```text
Branch: feat/saaf-karachi-frontend (confirm base branch and repository state before creating)
Read the locked frontend plan, backend plan, this execution file and repository conventions.
Inspect git status, current branch, package scripts, lockfile, existing routes/components and test setup.
Verify the assigned phase's backend dependency and frozen API contracts.
My approved task/queue is: [FILL FE-X or TASK FE-X-Y].
Follow all master/global rules. Implement only the named task, test it, report and stop.
Do not commit, push or deploy unless I explicitly approve that action in this turn.
```

## 5. Auto-run orchestrator

```text
AUTO-RUN only the exact approved QUEUE in strict order. Do not ask between tasks unless BLOCKED.
For each task: inspect current state, verify dependencies/contracts, complete recon, implement only task scope, run focused tests and report.
A failed test may be fixed within task scope and retried up to two times. If still red: STOP.
Stop on missing backend contract, product ambiguity, plan/repository drift, branch issue, unsafe action or missing prerequisite.
Never commit/push/deploy without explicit same-turn approval.
At queue end report task status, files, tests/exit codes, acceptance, blockers, deferred issues and handoff.
QUEUE: [paste one approved phase queue]
Start queue item 1 now.
```

## 6. Phase map and gates


### FE-0 — Contract freeze
- Priority: P0
- Backend dependency: SK-0
- Goal: Backend contracts aur repository alignment ko verify karna; unresolved CG items par implementation rokna.
- Queue: FE-0-1 → FE-0-2 → FE-0-3
- Entry: previous phase exit gate is green; current branch/repo state reviewed; relevant backend contracts frozen.
- Exit: every task acceptance passes; focused tests and required repository checks are recorded; real-backend verification is complete where the phase requires it; handoff exists.
- Stop: missing/changed API contract, unresolved product decision, role/permission mismatch, unsafe operation, blocked prerequisite or test still red after two scoped retries.


### FE-1 — Foundation and design system
- Priority: P0
- Backend dependency: SK-1
- Goal: React/Vite foundation, shared architecture, design tokens, API client, routing shell aur i18n ready karna.
- Queue: FE-1-1 → FE-1-2 → FE-1-3 → FE-1-4 → FE-1-5 → FE-1-6
- Entry: previous phase exit gate is green; current branch/repo state reviewed; relevant backend contracts frozen.
- Exit: every task acceptance passes; focused tests and required repository checks are recorded; real-backend verification is complete where the phase requires it; handoff exists.
- Stop: missing/changed API contract, unresolved product decision, role/permission mismatch, unsafe operation, blocked prerequisite or test still red after two scoped retries.


### FE-2 — Auth P0
- Priority: P0
- Backend dependency: SK-2
- Goal: Register, login, current user, route guards aur profile flow implement karna.
- Queue: FE-2-1 → FE-2-2 → FE-2-3 → FE-2-4
- Entry: previous phase exit gate is green; current branch/repo state reviewed; relevant backend contracts frozen.
- Exit: every task acceptance passes; focused tests and required repository checks are recorded; real-backend verification is complete where the phase requires it; handoff exists.
- Stop: missing/changed API contract, unresolved product decision, role/permission mismatch, unsafe operation, blocked prerequisite or test still red after two scoped retries.


### FE-3 — Report and my reports P0
- Priority: P0
- Backend dependency: SK-3
- Goal: Location/photo utilities, garbage report submission, citizen report list aur detail/proof deliver karna.
- Queue: FE-3-1 → FE-3-2 → FE-3-3 → FE-3-4 → FE-3-5
- Entry: previous phase exit gate is green; current branch/repo state reviewed; relevant backend contracts frozen.
- Exit: every task acceptance passes; focused tests and required repository checks are recorded; real-backend verification is complete where the phase requires it; handoff exists.
- Stop: missing/changed API contract, unresolved product decision, role/permission mismatch, unsafe operation, blocked prerequisite or test still red after two scoped retries.


### FE-4 — Volunteer flow P0
- Priority: P0
- Backend dependency: SK-4
- Goal: Nearby jobs, job detail, claim/release, claimed jobs aur mark-done proof flow deliver karna.
- Queue: FE-4-1 → FE-4-2 → FE-4-3 → FE-4-4 → FE-4-5
- Entry: previous phase exit gate is green; current branch/repo state reviewed; relevant backend contracts frozen.
- Exit: every task acceptance passes; focused tests and required repository checks are recorded; real-backend verification is complete where the phase requires it; handoff exists.
- Stop: missing/changed API contract, unresolved product decision, role/permission mismatch, unsafe operation, blocked prerequisite or test still red after two scoped retries.


### FE-5 — Heat and places P0
- Priority: P0
- Backend dependency: SK-5
- Goal: Heat warning, nearby water/shade, Home composition aur demo controls deliver karna.
- Queue: FE-5-1 → FE-5-2 → FE-5-3 → FE-5-4 → FE-5-5
- Entry: previous phase exit gate is green; current branch/repo state reviewed; relevant backend contracts frozen.
- Exit: every task acceptance passes; focused tests and required repository checks are recorded; real-backend verification is complete where the phase requires it; handoff exists.
- Stop: missing/changed API contract, unresolved product decision, role/permission mismatch, unsafe operation, blocked prerequisite or test still red after two scoped retries.


### FE-6 — P0 golden path and release readiness
- Priority: P0
- Backend dependency: SK-6
- Goal: Real backend ke saath end-to-end P0 journey, responsive/accessibility checks aur deployment preparation.
- Queue: FE-6-1 → FE-6-2 → FE-6-3 → FE-6-4
- Entry: previous phase exit gate is green; current branch/repo state reviewed; relevant backend contracts frozen.
- Exit: every task acceptance passes; focused tests and required repository checks are recorded; real-backend verification is complete where the phase requires it; handoff exists.
- Stop: missing/changed API contract, unresolved product decision, role/permission mismatch, unsafe operation, blocked prerequisite or test still red after two scoped retries.


### FE-7 — P1 boosters
- Priority: P1
- Backend dependency: SK-7
- Goal: P0 golden path pass hone ke baad AI recyclable detection, refresh/logout, duplicate hints, public map aur admin places.
- Queue: FE-7-1 → FE-7-2 → FE-7-3 → FE-7-4 → FE-7-5 → FE-7-6
- Entry: previous phase exit gate is green; current branch/repo state reviewed; relevant backend contracts frozen.
- Exit: every task acceptance passes; focused tests and required repository checks are recorded; real-backend verification is complete where the phase requires it; handoff exists.
- Stop: missing/changed API contract, unresolved product decision, role/permission mismatch, unsafe operation, blocked prerequisite or test still red after two scoped retries.


### FE-8 — Staff account and setup P2
- Priority: P2
- Backend dependency: SK-8
- Goal: P2 flag ke peeche staff account lifecycle, staff shell, request review aur team/vehicle/zone setup.
- Queue: FE-8-1 → FE-8-2 → FE-8-3 → FE-8-4 → FE-8-5 → FE-8-6
- Entry: previous phase exit gate is green; current branch/repo state reviewed; relevant backend contracts frozen.
- Exit: every task acceptance passes; focused tests and required repository checks are recorded; real-backend verification is complete where the phase requires it; handoff exists.
- Stop: missing/changed API contract, unresolved product decision, role/permission mismatch, unsafe operation, blocked prerequisite or test still red after two scoped retries.


### FE-9 — Municipal team workflow P2
- Priority: P2
- Backend dependency: SK-9
- Goal: Admin assignment/verification and Team Head operational workflow with status-specific actions.
- Queue: FE-9-1 → FE-9-2 → FE-9-3 → FE-9-4 → FE-9-5 → FE-9-6 → FE-9-7
- Entry: previous phase exit gate is green; current branch/repo state reviewed; relevant backend contracts frozen.
- Exit: every task acceptance passes; focused tests and required repository checks are recorded; real-backend verification is complete where the phase requires it; handoff exists.
- Stop: missing/changed API contract, unresolved product decision, role/permission mismatch, unsafe operation, blocked prerequisite or test still red after two scoped retries.


### FE-10 — Engagement and governance P2
- Priority: P2
- Backend dependency: SK-10
- Goal: Pickup requests, comments, reviews, timeline, notifications and audit UI.
- Queue: FE-10-1 → FE-10-2 → FE-10-3 → FE-10-4 → FE-10-5 → FE-10-6 → FE-10-7
- Entry: previous phase exit gate is green; current branch/repo state reviewed; relevant backend contracts frozen.
- Exit: every task acceptance passes; focused tests and required repository checks are recorded; real-backend verification is complete where the phase requires it; handoff exists.
- Stop: missing/changed API contract, unresolved product decision, role/permission mismatch, unsafe operation, blocked prerequisite or test still red after two scoped retries.


### FE-11 — Intelligence and AI P2
- Priority: P2
- Backend dependency: SK-11
- Goal: Optional intelligence, hotspots, ETA, analytics, AI extras and map layers with explicit labels.
- Queue: FE-11-1 → FE-11-2 → FE-11-3 → FE-11-4 → FE-11-5 → FE-11-6 → FE-11-7
- Entry: previous phase exit gate is green; current branch/repo state reviewed; relevant backend contracts frozen.
- Exit: every task acceptance passes; focused tests and required repository checks are recorded; real-backend verification is complete where the phase requires it; handoff exists.
- Stop: missing/changed API contract, unresolved product decision, role/permission mismatch, unsafe operation, blocked prerequisite or test still red after two scoped retries.


### FE-12 — Hardening and final audit
- Priority: P2
- Backend dependency: SK-12
- Goal: Frontend security, privacy, performance, accessibility, test coverage, traceability and release audit.
- Queue: FE-12-1 → FE-12-2 → FE-12-3 → FE-12-4 → FE-12-5 → FE-12-6 → FE-12-7
- Entry: previous phase exit gate is green; current branch/repo state reviewed; relevant backend contracts frozen.
- Exit: every task acceptance passes; focused tests and required repository checks are recorded; real-backend verification is complete where the phase requires it; handoff exists.
- Stop: missing/changed API contract, unresolved product decision, role/permission mismatch, unsafe operation, blocked prerequisite or test still red after two scoped retries.


### Suggested batches
- A: FE-0 → FE-2 (contract, foundation, auth)
- B: FE-3 → FE-4 (report and volunteer P0)
- C: FE-5 → FE-6 (heat and P0 release gate)
- D: FE-7 (P1 demo boosters; prioritize FE-7-1 recyclable detection if time is limited)
- E: FE-8 → FE-9 (staff setup and municipal workflow)
- F: FE-10 (engagement and governance)
- G: FE-11 (intelligence and AI extras)
- H: FE-12 (hardening and final audit)
- I: deployment as a separately approved action

## 7. Detailed standalone task prompts

> Attach `saaf-karachi-frontend-plan.md`, `saaf-karachi-backend-plan.md` and this file when sending any TASK block to an IDE coding agent.
> Each task below is standalone. The agent must still obey the master/global rules and stop at the task boundary.


### TASK FE-0-1 — Backend repo ke actual request/response contracts ko FE plan ke CG-01–11, CG-17 se compare karna.
- Phase: FE-0 — Contract freeze
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-0 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Read-only audit; endpoint, expected shape, actual shape, mismatch, evidence aur decision owner ki table.

```text
You are implementing Saaf Karachi frontend task FE-0-1: Backend repo ke actual request/response contracts ko FE plan ke CG-01–11, CG-17 se compare karna..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Backend repo ke actual request/response contracts ko FE plan ke CG-01–11, CG-17 se compare karna..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-0-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-0-2 — Approved contract decisions ko backend plan aur frontend plan mein synchronize karna.
- Phase: FE-0 — Contract freeze
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-0 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Sirf user-approved changes; backend plan authoritative; no code changes unless explicitly included.

```text
You are implementing Saaf Karachi frontend task FE-0-2: Approved contract decisions ko backend plan aur frontend plan mein synchronize karna..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Approved contract decisions ko backend plan aur frontend plan mein synchronize karna..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-0-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-0-3 — Frozen contract se Zod schemas, TypeScript inferred types aur deterministic fixtures banana.
- Phase: FE-0 — Contract freeze
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-0 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: P0 endpoint schemas and fixtures; no guessed fields; schema tests.

```text
You are implementing Saaf Karachi frontend task FE-0-3: Frozen contract se Zod schemas, TypeScript inferred types aur deterministic fixtures banana..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Frozen contract se Zod schemas, TypeScript inferred types aur deterministic fixtures banana..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-0-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-1-1 — Vite, React, strict TypeScript, lint, Vitest, Testing Library aur folder structure.
- Phase: FE-1 — Foundation and design system
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-1 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Scaffold existing repo conventions ke mutabiq; lockfile; baseline scripts.

```text
You are implementing Saaf Karachi frontend task FE-1-1: Vite, React, strict TypeScript, lint, Vitest, Testing Library aur folder structure..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Vite, React, strict TypeScript, lint, Vitest, Testing Library aur folder structure..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-1-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-1-2 — Environment validation, feature flags aur safe config access.
- Phase: FE-1 — Foundation and design system
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-1 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: VITE_API_BASE_URL, VITE_DEMO_CONTROLS, VITE_FEATURE_P1, VITE_FEATURE_P2; public env warning.

```text
You are implementing Saaf Karachi frontend task FE-1-2: Environment validation, feature flags aur safe config access..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Environment validation, feature flags aur safe config access..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-1-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-1-3 — Design tokens, fonts aur reusable UI components.
- Phase: FE-1 — Foundation and design system
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-1 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Navy/green/yellow/ice palette; typography; Button, fields, cards, badges, sheets, toast, skeleton, empty/error states.

```text
You are implementing Saaf Karachi frontend task FE-1-3: Design tokens, fonts aur reusable UI components..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Design tokens, fonts aur reusable UI components..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-1-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-1-4 — Shared API client, envelope parsing, ApiError aur TanStack Query client.
- Phase: FE-1 — Foundation and design system
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-1 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Bearer token hook point; JSON/FormData; timeout; network errors; no component fetch.

```text
You are implementing Saaf Karachi frontend task FE-1-4: Shared API client, envelope parsing, ApiError aur TanStack Query client..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Shared API client, envelope parsing, ApiError aur TanStack Query client..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-1-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-1-5 — Router, layouts, error boundary, not-found aur offline banner.
- Phase: FE-1 — Foundation and design system
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-1 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Public/Citizen/Staff layout shell; lazy route foundation; no feature placeholders.

```text
You are implementing Saaf Karachi frontend task FE-1-5: Router, layouts, error boundary, not-found aur offline banner..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Router, layouts, error boundary, not-found aur offline banner..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-1-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-1-6 — Roman Urdu/English dictionaries aur language provider.
- Phase: FE-1 — Foundation and design system
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-1 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Roman Urdu default; English toggle; persisted preference; missing-key tests.

```text
You are implementing Saaf Karachi frontend task FE-1-6: Roman Urdu/English dictionaries aur language provider..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Roman Urdu/English dictionaries aur language provider..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-1-6
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-2-1 — Auth schemas, API functions, query keys aur AuthProvider.
- Phase: FE-2 — Auth P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-2 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Register/login/me contract; role never sent by client; session lifecycle.

```text
You are implementing Saaf Karachi frontend task FE-2-1: Auth schemas, API functions, query keys aur AuthProvider..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Auth schemas, API functions, query keys aur AuthProvider..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-2-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-2-2 — S01 Login aur S02 Register screens.
- Phase: FE-2 — Auth P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-2 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Validation, general credential error, duplicate email field error, loading/rate-limit/network states.

```text
You are implementing Saaf Karachi frontend task FE-2-2: S01 Login aur S02 Register screens..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: S01 Login aur S02 Register screens..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-2-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-2-3 — GuestOnly, RequireAuth, RequireRole guards aur role-home routing.
- Phase: FE-2 — Auth P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-2 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Safe internal next path; wrong-role screen; backend remains authority.

```text
You are implementing Saaf Karachi frontend task FE-2-3: GuestOnly, RequireAuth, RequireRole guards aur role-home routing..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: GuestOnly, RequireAuth, RequireRole guards aur role-home routing..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-2-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-2-4 — S12 Profile aur P0 local logout.
- Phase: FE-2 — Auth P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-2 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Read-only name/email/role; language toggle; clear session and query cache; no unsupported profile edit.

```text
You are implementing Saaf Karachi frontend task FE-2-4: S12 Profile aur P0 local logout..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: S12 Profile aur P0 local logout..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-2-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-3-1 — Geolocation hook, LocationPicker aur BaseMap.
- Phase: FE-3 — Report and my reports P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-3 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Permission only after user action; manual pin; Karachi default is map center only, never submitted as user location.

```text
You are implementing Saaf Karachi frontend task FE-3-1: Geolocation hook, LocationPicker aur BaseMap..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Geolocation hook, LocationPicker aur BaseMap..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-3-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-3-2 — Image compression aur PhotoInput.
- Phase: FE-3 — Report and my reports P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-3 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Camera/gallery, 1–3 images, JPEG/PNG/WebP, resize/compress, preview URL cleanup, size/error states.

```text
You are implementing Saaf Karachi frontend task FE-3-2: Image compression aur PhotoInput..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Image compression aur PhotoInput..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-3-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-3-3 — S05 report form with idempotency.
- Phase: FE-3 — Report and my reports P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-3 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Required photo/location/category/description; FormData; UUID clientRequestId reused on retry; hazardous warning.

```text
You are implementing Saaf Karachi frontend task FE-3-3: S05 report form with idempotency..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: S05 report form with idempotency..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-3-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-3-4 — S06 My Reports list and pagination.
- Phase: FE-3 — Report and my reports P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-3 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: GET /requests/mine; status mapping; loading/empty/error; no duplicate pages.

```text
You are implementing Saaf Karachi frontend task FE-3-4: S06 My Reports list and pagination..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: S06 My Reports list and pagination..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-3-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-3-5 — S07 report detail and completion proof.
- Phase: FE-3 — Report and my reports P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-3 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Owner-scoped detail; request/job progress timestamps; after photos; generic 404; no volunteer identity.

```text
You are implementing Saaf Karachi frontend task FE-3-5: S07 report detail and completion proof..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: S07 report detail and completion proof..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-3-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-4-1 — Jobs API, Zod schemas, query keys aur error mapping.
- Phase: FE-4 — Volunteer flow P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-4 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Nearby/detail/claimed/claim/release/done contracts; bounded params; server-owned claimability.

```text
You are implementing Saaf Karachi frontend task FE-4-1: Jobs API, Zod schemas, query keys aur error mapping..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Jobs API, Zod schemas, query keys aur error mapping..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-4-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-4-2 — S08 Nearby Jobs list and map/list presentation.
- Phase: FE-4 — Volunteer flow P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-4 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Radius <=10km, pagination, hazardous visible but not claimable, pickup excluded by backend, privacy-safe cards.

```text
You are implementing Saaf Karachi frontend task FE-4-2: S08 Nearby Jobs list and map/list presentation..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: S08 Nearby Jobs list and map/list presentation..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-4-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-4-3 — S09 Job Detail, safety sheet, claim and release.
- Phase: FE-4 — Volunteer flow P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-4 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Safety acknowledgement; no optimistic state; handle claim conflict/limit/not-claimable/invalid transition.

```text
You are implementing Saaf Karachi frontend task FE-4-3: S09 Job Detail, safety sheet, claim and release..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: S09 Job Detail, safety sheet, claim and release..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-4-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-4-4 — S10 My Clean-ups active/completed sections.
- Phase: FE-4 — Volunteer flow P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-4 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: CLAIMED and DONE lists; server count; expiry display; after-photo thumbnails.

```text
You are implementing Saaf Karachi frontend task FE-4-4: S10 My Clean-ups active/completed sections..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: S10 My Clean-ups active/completed sections..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-4-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-4-5 — S11 Mark Done with mandatory after photo.
- Phase: FE-4 — Volunteer flow P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-4 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: 1–3 photos; retry preservation; ownership guard; transition conflict reconciliation.

```text
You are implementing Saaf Karachi frontend task FE-4-5: S11 Mark Done with mandatory after photo..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: S11 Mark Done with mandatory after photo..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-4-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-5-1 — Heat and places API functions, schemas and query keys.
- Phase: FE-5 — Heat and places P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-5 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Lat/lng/radius/type; server response validation; UNKNOWN and places fallback.

```text
You are implementing Saaf Karachi frontend task FE-5-1: Heat and places API functions, schemas and query keys..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Heat and places API functions, schemas and query keys..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-5-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-5-2 — Reusable HeatStrip component.
- Phase: FE-5 — Heat and places P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-5 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: NORMAL/CAUTION/DANGER/UNKNOWN visual and textual states; advice; simulated label.

```text
You are implementing Saaf Karachi frontend task FE-5-2: Reusable HeatStrip component..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Reusable HeatStrip component..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-5-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-5-3 — S04 Heat screen with map, list, filters and directions.
- Phase: FE-5 — Heat and places P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-5 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Server distance order; marker/list sync; list remains usable if map fails; location denied/manual pin.

```text
You are implementing Saaf Karachi frontend task FE-5-3: S04 Heat screen with map, list, filters and directions..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: S04 Heat screen with map, list, filters and directions..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-5-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-5-4 — S03 Home screen composition.
- Phase: FE-5 — Heat and places P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-5 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Heat summary, report/cleanup actions, nearby points and latest report; core actions usable while heat loads/fails.

```text
You are implementing Saaf Karachi frontend task FE-5-4: S03 Home screen composition..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: S03 Home screen composition..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-5-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-5-5 — Demo controls behind VITE_DEMO_CONTROLS.
- Phase: FE-5 — Heat and places P0
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-5 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Live/Normal/Caution/Danger selector; simulated tag only when server confirms simulated; production disabled by default.

```text
You are implementing Saaf Karachi frontend task FE-5-5: Demo controls behind VITE_DEMO_CONTROLS..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Demo controls behind VITE_DEMO_CONTROLS..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-5-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-6-1 — Playwright P0 golden-path E2E.
- Phase: FE-6 — P0 golden path and release readiness
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-6 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: User A report; User B finds/claims/completes; User A sees proof; heat and demo scenario.

```text
You are implementing Saaf Karachi frontend task FE-6-1: Playwright P0 golden-path E2E..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Playwright P0 golden-path E2E..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-6-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-6-2 — P0 responsive, accessibility and manual device verification.
- Phase: FE-6 — P0 golden path and release readiness
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-6 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: 360px, keyboard, screen reader basics, camera/gallery, GPS granted/denied, slow network.

```text
You are implementing Saaf Karachi frontend task FE-6-2: P0 responsive, accessibility and manual device verification..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: P0 responsive, accessibility and manual device verification..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-6-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-6-3 — README, env example and operational handoff.
- Phase: FE-6 — P0 golden path and release readiness
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-6 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Setup, scripts, API origin, HTTPS camera/GPS note, MSW/test setup, known limitations.

```text
You are implementing Saaf Karachi frontend task FE-6-3: README, env example and operational handoff..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: README, env example and operational handoff..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-6-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-6-4 — Deployment preparation and verification checklist.
- Phase: FE-6 — P0 golden path and release readiness
- Priority: P0
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-6 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Build/dist, SPA rewrite, HTTPS API, exact CORS origin, environment audit; prepare only, do not deploy without approval.

```text
You are implementing Saaf Karachi frontend task FE-6-4: Deployment preparation and verification checklist..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Deployment preparation and verification checklist..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-6-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-7-1 — Recyclables AI suggestion card (F-AI-01).
- Phase: FE-7 — P1 boosters
- Priority: P1
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-7 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Explicit user action; selected photo; validated JSON; AI failure isolated; report remains submittable; VITE_FEATURE_P1.

```text
You are implementing Saaf Karachi frontend task FE-7-1: Recyclables AI suggestion card (F-AI-01)..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Recyclables AI suggestion card (F-AI-01)..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-7-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-7-2 — Refresh-token single-flight and server logout (F-AUTH-03).
- Phase: FE-7 — P1 boosters
- Priority: P1
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-7 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: One shared refresh promise; retry original request once; clear local session on failure/logout; cross-tab coordination.

```text
You are implementing Saaf Karachi frontend task FE-7-2: Refresh-token single-flight and server logout (F-AUTH-03)..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Refresh-token single-flight and server logout (F-AUTH-03)..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-7-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-7-3 — Duplicate suggestions (F-REP-07).
- Phase: FE-7 — P1 boosters
- Priority: P1
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-7 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: 500ms debounce; max 5 suggestions; suggestion only; never block submission or auto-merge.

```text
You are implementing Saaf Karachi frontend task FE-7-3: Duplicate suggestions (F-REP-07)..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Duplicate suggestions (F-REP-07)..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-7-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-7-4 — Public map (F-MAP-02).
- Phase: FE-7 — P1 boosters
- Priority: P1
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-7 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Public-safe points only; layer toggles; list alternative; directions; no reporter/volunteer identity.

```text
You are implementing Saaf Karachi frontend task FE-7-4: Public map (F-MAP-02)..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Public map (F-MAP-02)..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-7-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-7-5 — Admin places management (F-HEAT-04).
- Phase: FE-7 — P1 boosters
- Priority: P1
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-7 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Admin-only CRUD/list/filter; map location picker; confirm delete; invalidate places/heat cache; require CG-16.

```text
You are implementing Saaf Karachi frontend task FE-7-5: Admin places management (F-HEAT-04)..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Admin places management (F-HEAT-04)..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-7-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-7-6 — OpenAPI-generated type drift check.
- Phase: FE-7 — P1 boosters
- Priority: P1
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-7 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Generate/compare types only if backend OpenAPI is published; CI drift check; do not invent schema.

```text
You are implementing Saaf Karachi frontend task FE-7-6: OpenAPI-generated type drift check..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: OpenAPI-generated type drift check..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-7-6
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-8-1 — P2 contract freeze for staff account and invite endpoints.
- Phase: FE-8 — Staff account and setup P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-8 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: List exact contracts and backend evidence; stop if missing.

```text
You are implementing Saaf Karachi frontend task FE-8-1: P2 contract freeze for staff account and invite endpoints..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: P2 contract freeze for staff account and invite endpoints..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-8-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-8-2 — Forgot password, reset password and staff activation screens.
- Phase: FE-8 — Staff account and setup P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-8 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Same forgot-password success response; remove token from URL history; expired-token states.

```text
You are implementing Saaf Karachi frontend task FE-8-2: Forgot password, reset password and staff activation screens..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Forgot password, reset password and staff activation screens..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-8-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-8-3 — Admin invite screen and staff navigation shell.
- Phase: FE-8 — Staff account and setup P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-8 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Role-aware navigation; invite form; no unauthorized write controls.

```text
You are implementing Saaf Karachi frontend task FE-8-3: Admin invite screen and staff navigation shell..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Admin invite screen and staff navigation shell..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-8-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-8-4 — Staff request review list and detail.
- Phase: FE-8 — Staff account and setup P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-8 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Paginated requests, approve/reject, required rejection reason; do not expose reject until CG-19 behavior is frozen.

```text
You are implementing Saaf Karachi frontend task FE-8-4: Staff request review list and detail..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Staff request review list and detail..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-8-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-8-5 — Request linking workflow.
- Phase: FE-8 — Staff account and setup P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-8 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Only OPEN jobs; target selection; confirmation explains empty old job cancellation; contract-gated.

```text
You are implementing Saaf Karachi frontend task FE-8-5: Request linking workflow..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Request linking workflow..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-8-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-8-6 — Teams, vehicles and service zones admin/read-only screens.
- Phase: FE-8 — Staff account and setup P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-8 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Admin write, Supervisor read-only; team-head selector requires CG-18; polygon editor validates >=3 points.

```text
You are implementing Saaf Karachi frontend task FE-8-6: Teams, vehicles and service zones admin/read-only screens..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Teams, vehicles and service zones admin/read-only screens..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-8-6
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-9-1 — P2 contract freeze for jobs, eligible teams, assignment and transitions.
- Phase: FE-9 — Municipal team workflow P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-9 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Confirm endpoints, bodies, status machine and role scopes before UI.

```text
You are implementing Saaf Karachi frontend task FE-9-1: P2 contract freeze for jobs, eligible teams, assignment and transitions..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: P2 contract freeze for jobs, eligible teams, assignment and transitions..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-9-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-9-2 — Staff jobs list, filters and job detail/history.
- Phase: FE-9 — Municipal team workflow P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-9 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Bounded filters/pagination; status labels; no unsupported actions.

```text
You are implementing Saaf Karachi frontend task FE-9-2: Staff jobs list, filters and job detail/history..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Staff jobs list, filters and job detail/history..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-9-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-9-3 — Eligible team assignment and unassignment UI.
- Phase: FE-9 — Municipal team workflow P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-9 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Server ranking/order and exclusion reasons; assign/unassign/reassign; conflict refetch.

```text
You are implementing Saaf Karachi frontend task FE-9-3: Eligible team assignment and unassignment UI..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Eligible team assignment and unassignment UI..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-9-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-9-4 — Verify, rework and reopen review UI.
- Phase: FE-9 — Municipal team workflow P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-9 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Before/after evidence; reason required for rework/reopen; only valid status action.

```text
You are implementing Saaf Karachi frontend task FE-9-4: Verify, rework and reopen review UI..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Verify, rework and reopen review UI..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-9-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-9-5 — Team Head jobs and availability screen.
- Phase: FE-9 — Municipal team workflow P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-9 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Own team only; OFF_DUTY/AVAILABLE user choices; BUSY server-owned.

```text
You are implementing Saaf Karachi frontend task FE-9-5: Team Head jobs and availability screen..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Team Head jobs and availability screen..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-9-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-9-6 — Team job accept/start/complete and duty location.
- Phase: FE-9 — Municipal team workflow P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-9 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Status-specific actions; before/after photos; Team Head never sees verify; location sharing only on-duty and app-open.

```text
You are implementing Saaf Karachi frontend task FE-9-6: Team job accept/start/complete and duty location..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Team job accept/start/complete and duty location..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-9-6
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-9-7 — Staff operational map.
- Phase: FE-9 — Municipal team workflow P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-9 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Team/job layers; stale location flag; permission-scoped data; accessible list alternative.

```text
You are implementing Saaf Karachi frontend task FE-9-7: Staff operational map..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Staff operational map..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-9-7
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-10-1 — P2 contract freeze for comments/reviews/history/notifications/audit.
- Phase: FE-10 — Engagement and governance P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-10 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Freeze schemas, request/response, pagination, read-state and permission matrix.

```text
You are implementing Saaf Karachi frontend task FE-10-1: P2 contract freeze for comments/reviews/history/notifications/audit..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: P2 contract freeze for comments/reviews/history/notifications/audit..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-10-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-10-2 — Pickup request mode.
- Phase: FE-10 — Engagement and governance P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-10 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Only after backend contract; clear municipal-team-only explanation; no volunteer claim expectation.

```text
You are implementing Saaf Karachi frontend task FE-10-2: Pickup request mode..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Pickup request mode..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-10-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-10-3 — Request comments.
- Phase: FE-10 — Engagement and governance P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-10 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Max 500 characters; owner/staff visibility per backend; loading/error/empty states.

```text
You are implementing Saaf Karachi frontend task FE-10-3: Request comments..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Request comments..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-10-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-10-4 — Post-completion rating and review.
- Phase: FE-10 — Engagement and governance P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-10 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: 1–5 rating; one-time submission; hide form if already reviewed; backend response must support state.

```text
You are implementing Saaf Karachi frontend task FE-10-4: Post-completion rating and review..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Post-completion rating and review..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-10-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-10-5 — Citizen-safe request timeline.
- Phase: FE-10 — Engagement and governance P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-10 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Render server history only; do not infer missing transitions or leak staff/private metadata.

```text
You are implementing Saaf Karachi frontend task FE-10-5: Citizen-safe request timeline..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Citizen-safe request timeline..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-10-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-10-6 — Notifications list and mark-read.
- Phase: FE-10 — Engagement and governance P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-10 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: 60s polling only while visible; known internal entityRef routes only; no push notifications.

```text
You are implementing Saaf Karachi frontend task FE-10-6: Notifications list and mark-read..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Notifications list and mark-read..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-10-6
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-10-7 — Read-only audit screen.
- Phase: FE-10 — Engagement and governance P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-10 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Role-gated, paginated, bounded filters; no edit/delete controls.

```text
You are implementing Saaf Karachi frontend task FE-10-7: Read-only audit screen..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Read-only audit screen..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-10-7
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-11-1 — P2 contract freeze for AI/intelligence/map data.
- Phase: FE-11 — Intelligence and AI P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-11 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Verify each endpoint, schemas, unavailable states and privacy fields.

```text
You are implementing Saaf Karachi frontend task FE-11-1: P2 contract freeze for AI/intelligence/map data..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: P2 contract freeze for AI/intelligence/map data..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-11-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-11-2 — AI category suggestion and complaint draft.
- Phase: FE-11 — Intelligence and AI P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-11 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: User confirms category; complaint draft editable; never auto-submit.

```text
You are implementing Saaf Karachi frontend task FE-11-2: AI category suggestion and complaint draft..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: AI category suggestion and complaint draft..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-11-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-11-3 — Duplicate similarity and hotspot insights.
- Phase: FE-11 — Intelligence and AI P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-11 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Similarity is suggestion; hotspot heuristic disclosed; AI-generated insight visibly labeled AI.

```text
You are implementing Saaf Karachi frontend task FE-11-3: Duplicate similarity and hotspot insights..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Duplicate similarity and hotspot insights..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-11-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-11-4 — Hotspot map/list and admin recalculation.
- Phase: FE-11 — Intelligence and AI P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-11 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Severity, counts and time window; admin-only recalculate with confirmation; map/list parity.

```text
You are implementing Saaf Karachi frontend task FE-11-4: Hotspot map/list and admin recalculation..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Hotspot map/list and admin recalculation..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-11-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-11-5 — ETA display and unavailable state.
- Phase: FE-11 — Intelligence and AI P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-11 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Show basis/calculatedAt when supplied; UNAVAILABLE means no estimate, never fabricate.

```text
You are implementing Saaf Karachi frontend task FE-11-5: ETA display and unavailable state..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: ETA display and unavailable state..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-11-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-11-6 — Analytics dashboard with bounded date range.
- Phase: FE-11 — Intelligence and AI P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-11 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Server aggregates only; validate range and role; empty/error states.

```text
You are implementing Saaf Karachi frontend task FE-11-6: Analytics dashboard with bounded date range..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Analytics dashboard with bounded date range..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-11-6
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-11-7 — Public map dustbin layer and map filters.
- Phase: FE-11 — Intelligence and AI P2
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-11 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Only public-safe fields; layer toggle and accessible list.

```text
You are implementing Saaf Karachi frontend task FE-11-7: Public map dustbin layer and map filters..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Public map dustbin layer and map filters..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-11-7
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-12-1 — Security and privacy audit.
- Phase: FE-12 — Hardening and final audit
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-12 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: No secrets, PII logs, unsafe HTML, client-supplied actor fields, unsafe redirects or leaked private data.

```text
You are implementing Saaf Karachi frontend task FE-12-1: Security and privacy audit..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Security and privacy audit..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-12-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-12-2 — Accessibility audit and remediation.
- Phase: FE-12 — Hardening and final audit
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-12 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Contrast, focus, labels, keyboard, focus trap, live regions, reduced motion, 200% zoom.

```text
You are implementing Saaf Karachi frontend task FE-12-2: Accessibility audit and remediation..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Accessibility audit and remediation..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-12-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-12-3 — Performance and bundle audit.
- Phase: FE-12 — Hardening and final audit
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-12 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Route lazy loading, Leaflet chunk, image lazy loading, P2 split, slow-3G Home usability.

```text
You are implementing Saaf Karachi frontend task FE-12-3: Performance and bundle audit..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Performance and bundle audit..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-12-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-12-4 — Offline/slow-network and resilience audit.
- Phase: FE-12 — Hardening and final audit
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-12 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Offline banner, cached-data stale notice, no offline queue, preserved in-progress form, explicit retry.

```text
You are implementing Saaf Karachi frontend task FE-12-4: Offline/slow-network and resilience audit..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Offline/slow-network and resilience audit..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-12-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-12-5 — Automated test coverage and full regression.
- Phase: FE-12 — Hardening and final audit
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-12 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Unit/component/E2E; no weakened tests; real backend test environment; record exact commands.

```text
You are implementing Saaf Karachi frontend task FE-12-5: Automated test coverage and full regression..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Automated test coverage and full regression..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-12-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-12-6 — Feature traceability and final Definition of Done audit.
- Phase: FE-12 — Hardening and final audit
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-12 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Every shipped feature maps to screen/API/phase/test; no incomplete routes or dead buttons.

```text
You are implementing Saaf Karachi frontend task FE-12-6: Feature traceability and final Definition of Done audit..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Feature traceability and final Definition of Done audit..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-12-6
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


### TASK FE-12-7 — Final release report and handoff.
- Phase: FE-12 — Hardening and final audit
- Priority: P2
- Role: Senior frontend engineer; task-scoped implementation.
- Depends on: SK-12 backend phase and all earlier tasks in this frontend phase.
- Unblocks: next numbered task; final task unblocks phase exit review.
- Scope: Known issues, evidence, deployment status, demo checklist, deferred backlog and next-step approval.

```text
You are implementing Saaf Karachi frontend task FE-12-7: Final release report and handoff..
AUTHORITY:
  1. Read the relevant sections of docs/saaf-karachi-frontend-plan.md.
  2. Read the matching backend sections in docs/saaf-karachi-backend-plan.md.
  3. Follow this execution file's global rules and master prompt.
  4. Backend plan is authoritative for endpoint paths, request/response fields, roles, permissions and state transitions.
PREREQUISITES:
  1. Verify prior task handoff, current branch and git status.
  2. Inspect package scripts, lockfile, current implementation and test patterns.
  3. Confirm every API contract required by this task is frozen and implemented in the backend.
  4. If contract/repository behavior differs, produce evidence and STOP; do not guess or silently adapt.
RECON:
  1. Locate existing related screens, route definitions, feature api.ts, schemas, hooks, query keys, shared components and tests.
  2. Trace the relevant UI action to the exact backend endpoint and response shape.
  3. Inspect existing design tokens, i18n keys, loading/error patterns and accessibility conventions.
  4. Identify affected files and focused tests before editing.
IMPLEMENT:
  1. Complete only this scope: Final release report and handoff..
  2. Reuse existing shared components and feature boundaries; avoid duplicate abstractions and unrelated refactors.
  3. Keep HTTP calls in feature api.ts; validate responses with Zod; expose server state through TanStack Query hooks.
  4. Keep screens focused on composition and loading/empty/error/success presentation.
  5. Use only backend-approved fields, endpoint paths, status values and error codes.
  6. Enforce role-aware UX without pretending client guards replace backend authorization.
  7. Keep all user-visible strings in English and Roman Urdu dictionaries.
  8. Preserve mobile-first layout, visible labels, 48px touch targets and accessible interaction.
  9. Keep feature flag behavior exact; flag-off P1/P2 routes must not be registered.
  10. Do not add a placeholder, fake success, mock production record, dead button or undocumented endpoint.
TESTS:
  1. Add/update unit tests for schemas, formatters, status mapping or pure helpers relevant to the task.
  2. Add component tests with Testing Library + MSW for success, loading, empty and error states.
  3. Cover validation, permission-aware rendering, server error mapping and retry behavior relevant to the task.
  4. For mutations, verify pending/disabled state, duplicate-submit prevention, server-confirmed result and cache invalidation.
  5. For uploads/location/maps, test denied permission, invalid file, recoverable failure and accessible list/manual alternative where relevant.
  6. Add/update Playwright coverage when the task changes a golden path or role workflow.
  7. Run focused tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY / PRIVACY REVIEW:
  - No private secrets in VITE_* or bundled assets.
  - No token, email, precise location or private media URL in logs.
  - No client-supplied actor userId/role/teamId/status.
  - No unsafe HTML rendering of user/AI text.
  - No private reporter/volunteer data in public UI.
  - No external redirect through untrusted next/entityRef values.
  - No unapproved P1/P2 route when its flag is off.
DO NOT:
  - Start the next task or broaden scope.
  - Change backend code/contracts in this frontend task.
  - Commit, push, deploy or mutate production without explicit same-turn approval.
  - Disable, skip, delete or weaken tests.
  - Claim manual device/E2E/deployment verification that was not performed.
ACCEPTANCE:
  [ ] Task scope matches the locked frontend/backend plans only.
  [ ] Required backend contracts are frozen and verified.
  [ ] No invented endpoint, field, role, status or business rule.
  [ ] UI has the required loading/empty/error/success states.
  [ ] Every visible action performs its advertised behavior.
  [ ] 360px layout and keyboard/accessibility basics are preserved.
  [ ] Roman Urdu and English strings are present.
  [ ] Relevant tests pass; unavailable checks are marked BLOCKED/NOT RUN.
  [ ] Diff contains no secrets, unrelated refactor or accidental artifacts.
HANDOFF:
  - State whether next task prerequisites are satisfied.
  - List unresolved contract or design decisions with evidence.
  - List deferred issues without implementing them.
DONE REPORT:
  ## Task FE-12-7
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary of implemented UI/data behavior
  Contracts: endpoints and schemas verified; mismatches if any
  Tests: exact command, exit code and result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or NOT PERFORMED
  Accessibility/responsive: exact checks or NOT PERFORMED
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues/backlog items
  Handoff: next task readiness
```


## 8. Phase-specific queue prompts

Use these only after approving the exact phase queue. A queue does not authorize later phases.


### FE-0 queue
```text
AUTO-RUN ONLY this approved queue in strict order:
FE-0-1, FE-0-2, FE-0-3
Phase goal: Backend contracts aur repository alignment ko verify karna; unresolved CG items par implementation rokna.
Before each task verify prior handoff and backend contract. Stop immediately on missing contract, plan drift or unsafe operation.
Do not start another phase after this queue. Do not commit, push or deploy.
At completion report phase gate evidence and whether the next phase is unblocked.
```


### FE-1 queue
```text
AUTO-RUN ONLY this approved queue in strict order:
FE-1-1, FE-1-2, FE-1-3, FE-1-4, FE-1-5, FE-1-6
Phase goal: React/Vite foundation, shared architecture, design tokens, API client, routing shell aur i18n ready karna.
Before each task verify prior handoff and backend contract. Stop immediately on missing contract, plan drift or unsafe operation.
Do not start another phase after this queue. Do not commit, push or deploy.
At completion report phase gate evidence and whether the next phase is unblocked.
```


### FE-2 queue
```text
AUTO-RUN ONLY this approved queue in strict order:
FE-2-1, FE-2-2, FE-2-3, FE-2-4
Phase goal: Register, login, current user, route guards aur profile flow implement karna.
Before each task verify prior handoff and backend contract. Stop immediately on missing contract, plan drift or unsafe operation.
Do not start another phase after this queue. Do not commit, push or deploy.
At completion report phase gate evidence and whether the next phase is unblocked.
```


### FE-3 queue
```text
AUTO-RUN ONLY this approved queue in strict order:
FE-3-1, FE-3-2, FE-3-3, FE-3-4, FE-3-5
Phase goal: Location/photo utilities, garbage report submission, citizen report list aur detail/proof deliver karna.
Before each task verify prior handoff and backend contract. Stop immediately on missing contract, plan drift or unsafe operation.
Do not start another phase after this queue. Do not commit, push or deploy.
At completion report phase gate evidence and whether the next phase is unblocked.
```


### FE-4 queue
```text
AUTO-RUN ONLY this approved queue in strict order:
FE-4-1, FE-4-2, FE-4-3, FE-4-4, FE-4-5
Phase goal: Nearby jobs, job detail, claim/release, claimed jobs aur mark-done proof flow deliver karna.
Before each task verify prior handoff and backend contract. Stop immediately on missing contract, plan drift or unsafe operation.
Do not start another phase after this queue. Do not commit, push or deploy.
At completion report phase gate evidence and whether the next phase is unblocked.
```


### FE-5 queue
```text
AUTO-RUN ONLY this approved queue in strict order:
FE-5-1, FE-5-2, FE-5-3, FE-5-4, FE-5-5
Phase goal: Heat warning, nearby water/shade, Home composition aur demo controls deliver karna.
Before each task verify prior handoff and backend contract. Stop immediately on missing contract, plan drift or unsafe operation.
Do not start another phase after this queue. Do not commit, push or deploy.
At completion report phase gate evidence and whether the next phase is unblocked.
```


### FE-6 queue
```text
AUTO-RUN ONLY this approved queue in strict order:
FE-6-1, FE-6-2, FE-6-3, FE-6-4
Phase goal: Real backend ke saath end-to-end P0 journey, responsive/accessibility checks aur deployment preparation.
Before each task verify prior handoff and backend contract. Stop immediately on missing contract, plan drift or unsafe operation.
Do not start another phase after this queue. Do not commit, push or deploy.
At completion report phase gate evidence and whether the next phase is unblocked.
```


### FE-7 queue
```text
AUTO-RUN ONLY this approved queue in strict order:
FE-7-1, FE-7-2, FE-7-3, FE-7-4, FE-7-5, FE-7-6
Phase goal: P0 golden path pass hone ke baad AI recyclable detection, refresh/logout, duplicate hints, public map aur admin places.
Before each task verify prior handoff and backend contract. Stop immediately on missing contract, plan drift or unsafe operation.
Do not start another phase after this queue. Do not commit, push or deploy.
At completion report phase gate evidence and whether the next phase is unblocked.
```


### FE-8 queue
```text
AUTO-RUN ONLY this approved queue in strict order:
FE-8-1, FE-8-2, FE-8-3, FE-8-4, FE-8-5, FE-8-6
Phase goal: P2 flag ke peeche staff account lifecycle, staff shell, request review aur team/vehicle/zone setup.
Before each task verify prior handoff and backend contract. Stop immediately on missing contract, plan drift or unsafe operation.
Do not start another phase after this queue. Do not commit, push or deploy.
At completion report phase gate evidence and whether the next phase is unblocked.
```


### FE-9 queue
```text
AUTO-RUN ONLY this approved queue in strict order:
FE-9-1, FE-9-2, FE-9-3, FE-9-4, FE-9-5, FE-9-6, FE-9-7
Phase goal: Admin assignment/verification and Team Head operational workflow with status-specific actions.
Before each task verify prior handoff and backend contract. Stop immediately on missing contract, plan drift or unsafe operation.
Do not start another phase after this queue. Do not commit, push or deploy.
At completion report phase gate evidence and whether the next phase is unblocked.
```


### FE-10 queue
```text
AUTO-RUN ONLY this approved queue in strict order:
FE-10-1, FE-10-2, FE-10-3, FE-10-4, FE-10-5, FE-10-6, FE-10-7
Phase goal: Pickup requests, comments, reviews, timeline, notifications and audit UI.
Before each task verify prior handoff and backend contract. Stop immediately on missing contract, plan drift or unsafe operation.
Do not start another phase after this queue. Do not commit, push or deploy.
At completion report phase gate evidence and whether the next phase is unblocked.
```


### FE-11 queue
```text
AUTO-RUN ONLY this approved queue in strict order:
FE-11-1, FE-11-2, FE-11-3, FE-11-4, FE-11-5, FE-11-6, FE-11-7
Phase goal: Optional intelligence, hotspots, ETA, analytics, AI extras and map layers with explicit labels.
Before each task verify prior handoff and backend contract. Stop immediately on missing contract, plan drift or unsafe operation.
Do not start another phase after this queue. Do not commit, push or deploy.
At completion report phase gate evidence and whether the next phase is unblocked.
```


### FE-12 queue
```text
AUTO-RUN ONLY this approved queue in strict order:
FE-12-1, FE-12-2, FE-12-3, FE-12-4, FE-12-5, FE-12-6, FE-12-7
Phase goal: Frontend security, privacy, performance, accessibility, test coverage, traceability and release audit.
Before each task verify prior handoff and backend contract. Stop immediately on missing contract, plan drift or unsafe operation.
Do not start another phase after this queue. Do not commit, push or deploy.
At completion report phase gate evidence and whether the next phase is unblocked.
```


## 9. Cross-phase implementation rules

### 9.1 Feature architecture

```text
Route screen
  -> feature components
  -> feature hooks (TanStack Query)
  -> feature api.ts (HTTP + Zod parse)
  -> shared apiClient
  -> Backend /api/v1
```

- `api.ts`: HTTP request, serialization and Zod response parsing only.
- `hooks.ts`: query keys, mutations, invalidation and query options.
- `schemas.ts`: request/response Zod schemas and inferred TypeScript types.
- `keys.ts`: stable query key factory.
- `screens/`: route-level composition.
- `components/`: feature UI pieces.
- `index.ts`: public exports only.
- `shared/` must not import a feature.

### 9.2 Required frontend architecture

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
        StaffLayout.tsx
    features/
      auth/
      requests/
      jobs/
      heat/
      places/
      ai/
      map/
      operations/
      engagement/
      insights/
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

Only create files required by the assigned task. Do not create empty placeholder files.

### 9.3 Locked environment keys

```env
VITE_API_BASE_URL=http://localhost:4000/api/v1
VITE_DEMO_CONTROLS=false
VITE_FEATURE_P1=false
VITE_FEATURE_P2=false
```

All `VITE_*` values are public. No private provider/API credentials may be added.

### 9.4 API client requirements

- Base URL comes from validated `env.ts`.
- Add `Authorization: Bearer` only when a valid access token exists.
- Support JSON and FormData; browser sets multipart boundary.
- Timeout: normal 15 seconds, upload 60 seconds, AI 20 seconds.
- Parse `{success:true,data,meta?}` and `{success:false,error:{code,message,details?}}`.
- Network failure: `ApiError(0, 'NETWORK')`; timeout: `ApiError(0, 'TIMEOUT')`.
- P0 401 clears local session; P1 refresh behavior is implemented only in FE-7-2.
- GET retries only network/5xx, max two. Mutations do not auto-retry.

### 9.5 Query/cache rules

- `auth.me`: stale 5 minutes.
- `heat`: stale 10 minutes.
- Nearby and claimed jobs: stale 30 seconds.
- My requests/detail: stale 30 seconds; detail may refetch every 30 seconds until final.
- Round latitude/longitude to four decimals in query keys.
- Create report invalidates requests.mine and jobs.nearby.
- Claim/release invalidates jobs.nearby, jobs.claimed and jobs.detail.
- Done additionally invalidates requests queries.
- Login/logout clears query cache.
- No optimistic update for claim, release or done.

### 9.6 Design tokens and interaction

- Navy `#14235c`; green `#0b7a3e`; yellow `#ffc629`; ice `#f0f5fc`; white `#ffffff`; muted `#4a557a`; line `#cfd9ec`; red `#b3261e`.
- Chakra Petch for titles/temperature; Atkinson Hyperlegible for body; system-ui fallback.
- Screen padding 16px; content max 640px; staff console max 1200px.
- Touch targets >=48px; input text >=16px.
- Buttons/inputs radius 8px; cards 12px; badges pill.
- Yellow background always uses dark text. Color never carries meaning alone.
- Default language Roman Urdu; English toggle. Server `advice`/`tip` is displayed as returned.

### 9.7 Geolocation and photo rules

- Geolocation: high accuracy, timeout 10s, maximumAge 60s.
- Ask permission after user action; denied/unavailable offers manual map pin.
- Karachi map center `24.8607, 67.0011` is visual only and must never be submitted automatically.
- Photo types JPEG/PNG/WebP; 1–3 for report and completion; max 5MB each after compression.
- Resize longest side to 1600px; JPEG quality starts 0.82; reduce if still >5MB.
- Revoke object URLs after removal/unmount.
- Client compression does not replace backend MIME/EXIF validation.

### 9.8 P0 screen and test traceability

| Screen / behavior | API | Phase | Core tests |
|---|---|---|---|
| Login/register/profile | `/auth/login`, `/auth/register`, `/auth/me` | FE-2 | T01–T05, T23 |
| Report | `POST /requests` | FE-3 | T06–T10 |
| My reports/detail | `/requests/mine`, `/requests/:id` | FE-3 | T22 |
| Nearby jobs | `/jobs/nearby` | FE-4 | T11 |
| Claim/release | `/jobs/:id/claim`, `/release` | FE-4 | T12–T16 |
| Mark done/proof | `/jobs/:id/done` | FE-4 | T17–T18 |
| Heat/places | `/heat`, `/places/nearby` | FE-5 | T19–T21 |
| Golden path | Combined P0 APIs | FE-6 | E2E 12.4 in frontend plan |

### 9.9 P0 test matrix

| ID | Scenario | Expected |
|---|---|---|
| T01 | Register body | `role` is absent |
| T02 | Duplicate email | Field error; values preserved |
| T03 | Wrong password | General credential error |
| T04 | Protected route as guest | Login with safe `next` |
| T05 | `next=//evil.com` | Rejected/ignored |
| T06 | Report without photo | Submit blocked |
| T07 | Report double tap | One request |
| T08 | Report retry | Same `clientRequestId` |
| T09 | Location denied | Manual pin can submit |
| T10 | Upload 413/415 | Photo error; form preserved |
| T11 | Nearby empty | Empty state |
| T12 | Claim success | Server state updates |
| T13 | Claim conflict | Clear message + refetch |
| T14 | Claim limit | Link to My Clean-ups |
| T15 | Hazardous job | No claim action |
| T16 | Release | Server state returns to OPEN/list |
| T17 | Done without photo | Disabled with explanation |
| T18 | Done success | Proof available |
| T19 | Four heat levels | Correct label, icon and tone |
| T20 | Weather provider failure | UNKNOWN while places remain |
| T21 | Simulated heat | Demo tag only when response says simulated |
| T22 | Foreign request | Generic not-found |
| T23 | 401 | Session cleared in P0 |

### 9.10 Standard verification commands

Use only commands that actually exist in `package.json`; never invent scripts.

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run e2e
```

For each command report exact command, exit code and concise output. Missing script = NOT AVAILABLE; not executed = NOT RUN.

## 10. Release gates and demo readiness

### P0 submission gate

- [ ] Register and login work against real backend.
- [ ] Photo + confirmed location + description creates one report.
- [ ] Retry reuses the same idempotency key.
- [ ] Second citizen sees nearby job without reporter private data.
- [ ] Claim/release/done work against real backend.
- [ ] Double claim shows a clear conflict message.
- [ ] After proof is visible to the report owner.
- [ ] Heat warning and nearby water/shade work.
- [ ] UNKNOWN weather does not remove nearby places.
- [ ] Demo simulation is visibly marked and disabled by default.
- [ ] Deployed URL passes the golden path on a real phone.
- [ ] Recorded demo backup exists if venue internet/device permissions fail.

### P1 gate

- [ ] P0 E2E still passes with AI unavailable.
- [ ] Recyclables card is explicitly labeled AI suggestion.
- [ ] Refresh is single-flight and original request retries at most once.
- [ ] Duplicate suggestions never block report submission.
- [ ] Public map contains no private reporter/volunteer fields.
- [ ] Admin places is Admin-only and contract-backed.
- [ ] P1 routes are absent when `VITE_FEATURE_P1=false`.

### P2 gate

- [ ] Each sub-phase contract was frozen before UI implementation.
- [ ] Staff navigation and controls follow role matrix.
- [ ] Team Head never sees verify action.
- [ ] Team location sharing stops off-duty and when app is not active.
- [ ] Comments/reviews/timeline/notifications/audit match backend scope.
- [ ] AI insights and heuristic outputs are labeled correctly.
- [ ] P2 routes are absent when `VITE_FEATURE_P2=false`.

### Screen Definition of Done

A screen is done only when:
- [ ] Wired to the real backend contract.
- [ ] Loading, empty, error and success states exist.
- [ ] Every visible button performs its advertised action.
- [ ] 360px layout works without horizontal overflow.
- [ ] Keyboard and screen-reader basics pass.
- [ ] Both Roman Urdu and English strings exist.
- [ ] Tests pass or unavailable checks are explicitly BLOCKED/NOT RUN.
- [ ] No private data, fake success or placeholder content is exposed.

### Deployment checklist — separately approved

- Static host: Vercel, Netlify or Cloudflare Pages.
- Build output: `dist`.
- Configure SPA rewrite to `index.html` for client-side routes.
- `VITE_API_BASE_URL` points to deployed backend HTTPS `/api/v1`.
- Backend CORS allowlist contains the exact frontend origin.
- Rebuild after environment changes.
- Verify backend health/readiness before demo.
- Camera and geolocation require HTTPS (localhost exception).
- Do not deploy, change DNS, or alter production env without explicit same-turn approval.

### Demo sequence

1. Home: introduce the Karachi cleanliness/heat problem.
2. S05: User A submits photo + location report.
3. S08/S09: User B finds the job and reviews safety note.
4. S11: User B uploads after photo and marks done.
5. S07: User A sees resolved state and proof.
6. S04: show simulated DANGER, water and shade points; state clearly that simulation is demo data.
7. S05: show recyclable AI suggestion only if P1 is complete.
8. Staff workflow only if P2 is complete and contract-backed.
9. Keep a recorded video backup.

### Final handoff format

```text
## Saaf Karachi Frontend — Phase/Release Handoff
Status: PASS / FAIL / BLOCKED
Approved scope: exact phase/task queue
Branch and working tree: branch + clean/dirty; unrelated changes preserved
Backend contracts: verified endpoints/shapes; unresolved gaps
Implemented files: path + purpose
Routes/screens: added/changed/flagged
Behavior: user-visible actions and states
Tests: exact command + exit code; NOT RUN/BLOCKED where applicable
Manual checks: device/browser/permissions/network checks actually performed
Accessibility: exact checks performed
Responsive: viewport widths checked
Build: exact result
Deployment: NOT DEPLOYED / deployed only with approval and evidence
Acceptance: checklist with evidence
Blockers/decisions: evidence + impact + owner
Deferred/backlog: items not implemented
Next phase: READY / BLOCKED with reason
```
