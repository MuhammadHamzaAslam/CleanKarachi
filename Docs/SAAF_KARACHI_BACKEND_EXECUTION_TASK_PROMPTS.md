# Saaf Karachi Backend — Execution Phases & Detailed Task Prompts
> Version 1.0 · Backend-only · Node.js, Express, TypeScript, MongoDB/Mongoose
> Source of truth: `docs/saaf-karachi-backend-plan.md` (v3 Locked). Execution conventions modeled on the supplied task-prompt playbook.
> This file is an execution plan, not blanket permission to implement or deploy. User approves the phase/task or queue first.

## 1. Authority and locked context
- The supplied Saaf Karachi v3 plan is authoritative for features, roles, fields, endpoints, priorities, status machines and acceptance.
- Do not silently reconcile plan/repository conflicts. Report evidence and stop for a decision.
- Implement only the assigned TASK. No feature creep, unrelated refactor, frontend work, commit, push or deploy.
- Architecture is a modular monolith: route → controller → service → model; adapters isolate storage/weather/Gemini/email SDKs.
- Roles are CITIZEN, TEAM_HEAD, SUPERVISOR, ADMIN. Volunteer is a CITIZEN capability, not a separate role.
- Actor userId, role and teamId always come from auth context, never request body.
- Citizen private requests are owner-only; Team Head sees own team jobs; Team Head cannot verify own team completion.
- Use 404 for foreign resources where the plan requires hiding resource existence.
- API prefix is /api/v1. Use the plan's success/error envelopes and HTTP codes.
- GeoJSON Point coordinates are [longitude, latitude]; validate type, order and coordinate range.
- Every garbage report creates exactly one Request and one OPEN Job; retries must be idempotent.
- Volunteer claims are atomic; expiry 24h; max 3 active claims; hazardous and pickup jobs cannot be claimed.
- Heat thresholds: <38 NORMAL, 38–41.9 CAUTION, >=42 DANGER. They are demo thresholds, not medical advice.
- Open-Meteo cache 10 minutes, timeout 5 seconds; provider failure is UNKNOWN but places still return.
- Places default radius 2km, maximum 10km. Duplicate suggestions: 100m, 72h, same category, unresolved, max 5.
- Public map must never expose reporter identity/private fields. Team location history max retention 7 days.
- AI output is validated JSON; AI failure never blocks P0. Ranking is deterministic code; AI may explain.
- New ideas go to docs/backlog.md; no P2 before P0 golden path passes.

## 2. Global engineering rules
- Read the full plan sections and task prompt before editing.
- Inspect git status and current branch; preserve all unrelated changes.
- Check existing package scripts, code conventions and test patterns; never invent commands.
- Use strict TypeScript, explicit enums, validated DTOs and no avoidable any/unsafe casts.
- Validate params, query, body and multipart data at HTTP boundaries.
- Keep controllers thin; business rules, transitions, transactions and authorization-sensitive logic live in services.
- Models own schema constraints/indexes; third-party SDKs belong in adapters.
- Every sensitive database query includes tenant/owner/team scope required by the plan.
- Use atomic expected-state filters for claims, assignments and transitions; conflicts return 409.
- Transactions require replica-set support; document/check that requirement rather than assuming standalone Mongo supports them.
- Never log passwords, tokens, API keys, private media URLs or sensitive personal data.
- Production errors do not expose stack traces, provider internals or raw database errors.
- Uploads are size-bounded, content/MIME verified, image-only where required, and EXIF/GPS stripped.
- Raw refresh/invite/reset tokens are never stored; persist hashes with expiry and use/revoke state.
- Never hardcode secrets or commit .env; update .env.example with blank placeholders only.
- Never disable, skip, delete or weaken existing tests to obtain green status.
- Missing test infrastructure is BLOCKED, never PASS. Tests must not use production data.
- Run focused tests, then repository typecheck/lint/build where available; record exact commands and exit codes.
- Do not claim manual, E2E, load, restore or deployment verification unless actually performed.
- No production seed, migration, data deletion, service restart, commit, push or deploy without explicit same-turn approval.
- Stop at task boundary. Report files, evidence, tests, acceptance, blockers, deferred items and handoff.

## 3. Master prompt — paste with every task
```text
You are a Senior/Staff backend engineer implementing Saaf Karachi using Node.js, Express, strict TypeScript and MongoDB/Mongoose.
Read docs/saaf-karachi-backend-plan.md and this execution prompt file. The plan is locked and authoritative.
Implement ONLY the assigned TASK SK-* block. Do not invent fields, routes, roles, statuses, priorities or behavior.
Inspect repository state and existing conventions before coding; preserve user changes.
Controllers stay thin; services own rules, authorization, transitions and transactions; adapters isolate providers.
Identity/role/team ownership come from auth context. Enforce permissions server-side and test direct API denial.
Use input validation, atomic updates, idempotency, bounded queries and privacy-safe serializers.
Never expose incomplete routes. Never store raw one-time tokens or log secrets/PII.
Add tests for success, invalid input, authorization, ownership, conflict and provider failure relevant to the task.
Run required commands and report actual results. Unavailable infrastructure is BLOCKED.
Do not commit, push, deploy or mutate production without explicit approval this turn.
If plan/repo conflict or a missing decision blocks correctness, stop and report; do not guess.
Finish with exact files, behavior, tests/exit codes, acceptance, manual checks, blockers, deferred work and handoff.
```

## 4. Kickoff prompt
```text
Branch: feat/saaf-karachi-backend (confirm base branch before creating)
Read the locked plan, this execution file, repo conventions and the assigned full task block.
Inspect git status, baseline scripts and plan/repository alignment before edits.
My assigned task/queue is: [FILL SK-X or TASK SK-X-Y].
Follow master/global rules. Implement only the named task, test it, report and stop.
```

## 5. Auto-run orchestrator
```text
AUTO-RUN only the exact approved QUEUE in strict order. Do not ask between tasks unless BLOCKED.
For each task: inspect state, complete recon, implement only task scope, run all required tests and report.
A failed test may be fixed within task scope and retried up to two times. Still red: STOP.
Stop on missing prerequisite, product ambiguity, plan drift, branch issue or unsafe production operation.
Never commit/push/deploy without explicit same-turn approval.
At queue end report task status, files, tests/exit codes, acceptance, blockers, deferred issues and handoff.
QUEUE: [paste one approved phase queue]
Start queue item 1 now.
```

## 6. Phase map and gates
### SK-0 — Recon, decisions and baseline
- Goal: deliver recon, decisions and baseline according to the locked plan.
- Queue: SK-0-1 → SK-0-2 → SK-0-3
- Entry: previous phase exit gate is green; repo and plan reviewed.
- Exit: every task acceptance passes; required test results are recorded; handoff exists.
- Stop: unresolved rule, repo drift, unsafe action, blocked prerequisite or test still red after two scoped retries.
### SK-1 — Foundation
- Goal: deliver foundation according to the locked plan.
- Queue: SK-1-1 → SK-1-2 → SK-1-3 → SK-1-4 → SK-1-5
- Entry: previous phase exit gate is green; repo and plan reviewed.
- Exit: every task acceptance passes; required test results are recorded; handoff exists.
- Stop: unresolved rule, repo drift, unsafe action, blocked prerequisite or test still red after two scoped retries.
### SK-2 — Auth P0
- Goal: deliver auth p0 according to the locked plan.
- Queue: SK-2-1 → SK-2-2 → SK-2-3 → SK-2-4 → SK-2-5
- Entry: previous phase exit gate is green; repo and plan reviewed.
- Exit: every task acceptance passes; required test results are recorded; handoff exists.
- Stop: unresolved rule, repo drift, unsafe action, blocked prerequisite or test still red after two scoped retries.
### SK-3 — Report and job core P0
- Goal: deliver report and job core p0 according to the locked plan.
- Queue: SK-3-1 → SK-3-2 → SK-3-3 → SK-3-4 → SK-3-5 → SK-3-6 → SK-3-7
- Entry: previous phase exit gate is green; repo and plan reviewed.
- Exit: every task acceptance passes; required test results are recorded; handoff exists.
- Stop: unresolved rule, repo drift, unsafe action, blocked prerequisite or test still red after two scoped retries.
### SK-4 — Volunteer lifecycle P0
- Goal: deliver volunteer lifecycle p0 according to the locked plan.
- Queue: SK-4-1 → SK-4-2 → SK-4-3 → SK-4-4 → SK-4-5 → SK-4-6
- Entry: previous phase exit gate is green; repo and plan reviewed.
- Exit: every task acceptance passes; required test results are recorded; handoff exists.
- Stop: unresolved rule, repo drift, unsafe action, blocked prerequisite or test still red after two scoped retries.
### SK-5 — Heat and places P0
- Goal: deliver heat and places p0 according to the locked plan.
- Queue: SK-5-1 → SK-5-2 → SK-5-3 → SK-5-4 → SK-5-5 → SK-5-6 → SK-5-7
- Entry: previous phase exit gate is green; repo and plan reviewed.
- Exit: every task acceptance passes; required test results are recorded; handoff exists.
- Stop: unresolved rule, repo drift, unsafe action, blocked prerequisite or test still red after two scoped retries.
### SK-6 — P0 golden path and release
- Goal: deliver p0 golden path and release according to the locked plan.
- Queue: SK-6-1 → SK-6-2 → SK-6-3 → SK-6-4 → SK-6-5
- Entry: previous phase exit gate is green; repo and plan reviewed.
- Exit: every task acceptance passes; required test results are recorded; handoff exists.
- Stop: unresolved rule, repo drift, unsafe action, blocked prerequisite or test still red after two scoped retries.
### SK-7 — P1 boosters
- Goal: deliver p1 boosters according to the locked plan.
- Queue: SK-7-1 → SK-7-2 → SK-7-3 → SK-7-4 → SK-7-5 → SK-7-6
- Entry: previous phase exit gate is green; repo and plan reviewed.
- Exit: every task acceptance passes; required test results are recorded; handoff exists.
- Stop: unresolved rule, repo drift, unsafe action, blocked prerequisite or test still red after two scoped retries.
### SK-8 — Staff and operations setup P2
- Goal: deliver staff and operations setup p2 according to the locked plan.
- Queue: SK-8-1 → SK-8-2 → SK-8-3 → SK-8-4 → SK-8-5 → SK-8-6 → SK-8-7
- Entry: previous phase exit gate is green; repo and plan reviewed.
- Exit: every task acceptance passes; required test results are recorded; handoff exists.
- Stop: unresolved rule, repo drift, unsafe action, blocked prerequisite or test still red after two scoped retries.
### SK-9 — Municipal team workflow P2
- Goal: deliver municipal team workflow p2 according to the locked plan.
- Queue: SK-9-1 → SK-9-2 → SK-9-3 → SK-9-4 → SK-9-5 → SK-9-6 → SK-9-7
- Entry: previous phase exit gate is green; repo and plan reviewed.
- Exit: every task acceptance passes; required test results are recorded; handoff exists.
- Stop: unresolved rule, repo drift, unsafe action, blocked prerequisite or test still red after two scoped retries.
### SK-10 — Engagement and governance P2
- Goal: deliver engagement and governance p2 according to the locked plan.
- Queue: SK-10-1 → SK-10-2 → SK-10-3 → SK-10-4 → SK-10-5 → SK-10-6
- Entry: previous phase exit gate is green; repo and plan reviewed.
- Exit: every task acceptance passes; required test results are recorded; handoff exists.
- Stop: unresolved rule, repo drift, unsafe action, blocked prerequisite or test still red after two scoped retries.
### SK-11 — Intelligence and AI P2
- Goal: deliver intelligence and ai p2 according to the locked plan.
- Queue: SK-11-1 → SK-11-2 → SK-11-3 → SK-11-4 → SK-11-5 → SK-11-6 → SK-11-7 → SK-11-8
- Entry: previous phase exit gate is green; repo and plan reviewed.
- Exit: every task acceptance passes; required test results are recorded; handoff exists.
- Stop: unresolved rule, repo drift, unsafe action, blocked prerequisite or test still red after two scoped retries.
### SK-12 — Hardening and final audit
- Goal: deliver hardening and final audit according to the locked plan.
- Queue: SK-12-1 → SK-12-2 → SK-12-3 → SK-12-4 → SK-12-5 → SK-12-6 → SK-12-7
- Entry: previous phase exit gate is green; repo and plan reviewed.
- Exit: every task acceptance passes; required test results are recorded; handoff exists.
- Stop: unresolved rule, repo drift, unsafe action, blocked prerequisite or test still red after two scoped retries.

### Suggested batches
- A: SK-0 → SK-2 (recon, foundation, auth)
- B: SK-3 → SK-4 (report/job core and volunteer lifecycle)
- C: SK-5 → SK-6 (heat/places and P0 release gate)
- D: SK-7 (P1 demo boosters)
- E: SK-8 → SK-9 (municipal operations)
- F: SK-10 (engagement/audit)
- G: SK-11 (intelligence/AI extras)
- H: SK-12 (hardening/final audit)
- I: deployment as a separately approved task

## 7. Detailed standalone task prompts
> Attach the source plan and this file when sending any TASK block to an IDE coding agent.
### TASK SK-0-1 — Repo/stack reconnaissance
- Phase: SK-0 — Recon, decisions and baseline
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-0-1: Repo/stack reconnaissance.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Repo/stack reconnaissance.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-0-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-0-2 — Plan-to-repo drift report
- Phase: SK-0 — Recon, decisions and baseline
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-0-2: Plan-to-repo drift report.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Plan-to-repo drift report.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-0-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-0-3 — Branch and baseline checks
- Phase: SK-0 — Recon, decisions and baseline
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-0-3: Branch and baseline checks.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Branch and baseline checks.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-0-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-1-1 — Strict TypeScript structure
- Phase: SK-1 — Foundation
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-1-1: Strict TypeScript structure.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Strict TypeScript structure.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-1-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-1-2 — Environment validation
- Phase: SK-1 — Foundation
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-1-2: Environment validation.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Environment validation.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-1-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-1-3 — Mongo lifecycle and indexes
- Phase: SK-1 — Foundation
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-1-3: Mongo lifecycle and indexes.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Mongo lifecycle and indexes.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-1-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-1-4 — Express middleware/security/logging
- Phase: SK-1 — Foundation
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-1-4: Express middleware/security/logging.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Express middleware/security/logging.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-1-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-1-5 — Errors, validation, envelopes and health
- Phase: SK-1 — Foundation
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-1-5: Errors, validation, envelopes and health.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Errors, validation, envelopes and health.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-1-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-2-1 — User schema and indexes
- Phase: SK-2 — Auth P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-2-1: User schema and indexes.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: User schema and indexes.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-2-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-2-2 — Citizen register
- Phase: SK-2 — Auth P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-2-2: Citizen register.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Citizen register.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-2-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-2-3 — Login and access token
- Phase: SK-2 — Auth P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-2-3: Login and access token.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Login and access token.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-2-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-2-4 — Me endpoint and auth/role middleware
- Phase: SK-2 — Auth P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-2-4: Me endpoint and auth/role middleware.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Me endpoint and auth/role middleware.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-2-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-2-5 — Auth rate limits and regression
- Phase: SK-2 — Auth P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-2-5: Auth rate limits and regression.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Auth rate limits and regression.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-2-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-3-1 — Storage adapter and media schema
- Phase: SK-3 — Report and job core P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-3-1: Storage adapter and media schema.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Storage adapter and media schema.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-3-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-3-2 — Safe image upload validation
- Phase: SK-3 — Report and job core P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-3-2: Safe image upload validation.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Safe image upload validation.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-3-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-3-3 — Request/Job schemas and indexes
- Phase: SK-3 — Report and job core P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-3-3: Request/Job schemas and indexes.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Request/Job schemas and indexes.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-3-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-3-4 — Transactional report create and idempotency
- Phase: SK-3 — Report and job core P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-3-4: Transactional report create and idempotency.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Transactional report create and idempotency.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-3-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-3-5 — My requests and owner detail
- Phase: SK-3 — Report and job core P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-3-5: My requests and owner detail.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: My requests and owner detail.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-3-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-3-6 — Nearby jobs and bounded pagination
- Phase: SK-3 — Report and job core P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-3-6: Nearby jobs and bounded pagination.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Nearby jobs and bounded pagination.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-3-6
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-3-7 — Failure compensation and integration tests
- Phase: SK-3 — Report and job core P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-3-7: Failure compensation and integration tests.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Failure compensation and integration tests.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-3-7
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-4-1 — Transition service and history
- Phase: SK-4 — Volunteer lifecycle P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-4-1: Transition service and history.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Transition service and history.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-4-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-4-2 — Atomic claim with expiry
- Phase: SK-4 — Volunteer lifecycle P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-4-2: Atomic claim with expiry.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Atomic claim with expiry.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-4-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-4-3 — Max three active claims
- Phase: SK-4 — Volunteer lifecycle P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-4-3: Max three active claims.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Max three active claims.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-4-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-4-4 — Owner-only release
- Phase: SK-4 — Volunteer lifecycle P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-4-4: Owner-only release.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Owner-only release.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-4-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-4-5 — After-photo done and request resolution
- Phase: SK-4 — Volunteer lifecycle P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-4-5: After-photo done and request resolution.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: After-photo done and request resolution.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-4-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-4-6 — Expiry recovery and concurrency tests
- Phase: SK-4 — Volunteer lifecycle P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-4-6: Expiry recovery and concurrency tests.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Expiry recovery and concurrency tests.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-4-6
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-5-1 — Place model/indexes
- Phase: SK-5 — Heat and places P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-5-1: Place model/indexes.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Place model/indexes.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-5-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-5-2 — Idempotent safe demo seed
- Phase: SK-5 — Heat and places P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-5-2: Idempotent safe demo seed.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Idempotent safe demo seed.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-5-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-5-3 — Open-Meteo adapter/cache/timeout
- Phase: SK-5 — Heat and places P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-5-3: Open-Meteo adapter/cache/timeout.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Open-Meteo adapter/cache/timeout.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-5-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-5-4 — Locked heat thresholds and advice
- Phase: SK-5 — Heat and places P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-5-4: Locked heat thresholds and advice.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Locked heat thresholds and advice.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-5-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-5-5 — Heat endpoint provider fallback
- Phase: SK-5 — Heat and places P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-5-5: Heat endpoint provider fallback.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Heat endpoint provider fallback.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-5-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-5-6 — Nearby water/shade sorted results
- Phase: SK-5 — Heat and places P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-5-6: Nearby water/shade sorted results.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Nearby water/shade sorted results.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-5-6
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-5-7 — Demo simulation guard
- Phase: SK-5 — Heat and places P0
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-5-7: Demo simulation guard.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Demo simulation guard.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-5-7
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-6-1 — P0 report-to-done E2E
- Phase: SK-6 — P0 golden path and release
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-6-1: P0 report-to-done E2E.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: P0 report-to-done E2E.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-6-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-6-2 — Heat/places E2E
- Phase: SK-6 — P0 golden path and release
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-6-2: Heat/places E2E.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Heat/places E2E.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-6-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-6-3 — P0 API docs and local runbook
- Phase: SK-6 — P0 golden path and release
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-6-3: P0 API docs and local runbook.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: P0 API docs and local runbook.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-6-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-6-4 — Production readiness and rollback plan
- Phase: SK-6 — P0 golden path and release
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-6-4: Production readiness and rollback plan.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Production readiness and rollback plan.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-6-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-6-5 — Deployment approval-gated task
- Phase: SK-6 — P0 golden path and release
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-6-5: Deployment approval-gated task.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Deployment approval-gated task.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-6-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-7-1 — Gemini recyclable detection
- Phase: SK-7 — P1 boosters
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-7-1: Gemini recyclable detection.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Gemini recyclable detection.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-7-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-7-2 — Refresh rotation and logout
- Phase: SK-7 — P1 boosters
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-7-2: Refresh rotation and logout.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Refresh rotation and logout.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-7-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-7-3 — Duplicate suggestions
- Phase: SK-7 — P1 boosters
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-7-3: Duplicate suggestions.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Duplicate suggestions.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-7-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-7-4 — Privacy-safe public map
- Phase: SK-7 — P1 boosters
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-7-4: Privacy-safe public map.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Privacy-safe public map.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-7-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-7-5 — Admin places CRUD
- Phase: SK-7 — P1 boosters
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-7-5: Admin places CRUD.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Admin places CRUD.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-7-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-7-6 — OpenAPI implemented-route audit
- Phase: SK-7 — P1 boosters
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-7-6: OpenAPI implemented-route audit.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: OpenAPI implemented-route audit.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-7-6
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-8-1 — Staff invite/activation
- Phase: SK-8 — Staff and operations setup P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-8-1: Staff invite/activation.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Staff invite/activation.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-8-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-8-2 — Password recovery
- Phase: SK-8 — Staff and operations setup P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-8-2: Password recovery.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Password recovery.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-8-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-8-3 — Teams CRUD and Team Head constraints
- Phase: SK-8 — Staff and operations setup P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-8-3: Teams CRUD and Team Head constraints.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Teams CRUD and Team Head constraints.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-8-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-8-4 — Vehicles CRUD
- Phase: SK-8 — Staff and operations setup P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-8-4: Vehicles CRUD.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Vehicles CRUD.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-8-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-8-5 — GeoJSON service zones
- Phase: SK-8 — Staff and operations setup P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-8-5: GeoJSON service zones.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: GeoJSON service zones.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-8-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-8-6 — Request review approve/reject
- Phase: SK-8 — Staff and operations setup P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-8-6: Request review approve/reject.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Request review approve/reject.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-8-6
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-8-7 — Link requests and jobs
- Phase: SK-8 — Staff and operations setup P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-8-7: Link requests and jobs.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Link requests and jobs.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-8-7
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-9-1 — Eligibility and exclusion reasons
- Phase: SK-9 — Municipal team workflow P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-9-1: Eligibility and exclusion reasons.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Eligibility and exclusion reasons.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-9-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-9-2 — Assign/reassign/unassign
- Phase: SK-9 — Municipal team workflow P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-9-2: Assign/reassign/unassign.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Assign/reassign/unassign.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-9-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-9-3 — Accept and start
- Phase: SK-9 — Municipal team workflow P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-9-3: Accept and start.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Accept and start.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-9-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-9-4 — Evidence and completion
- Phase: SK-9 — Municipal team workflow P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-9-4: Evidence and completion.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Evidence and completion.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-9-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-9-5 — Verify/rework
- Phase: SK-9 — Municipal team workflow P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-9-5: Verify/rework.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Verify/rework.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-9-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-9-6 — Reopen and state consistency
- Phase: SK-9 — Municipal team workflow P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-9-6: Reopen and state consistency.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Reopen and state consistency.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-9-6
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-9-7 — Duty location and admin map
- Phase: SK-9 — Municipal team workflow P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-9-7: Duty location and admin map.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Duty location and admin map.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-9-7
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-10-1 — Pickup requests
- Phase: SK-10 — Engagement and governance P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-10-1: Pickup requests.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Pickup requests.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-10-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-10-2 — Comments
- Phase: SK-10 — Engagement and governance P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-10-2: Comments.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Comments.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-10-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-10-3 — One-time review
- Phase: SK-10 — Engagement and governance P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-10-3: One-time review.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: One-time review.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-10-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-10-4 — Citizen-safe timeline
- Phase: SK-10 — Engagement and governance P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-10-4: Citizen-safe timeline.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Citizen-safe timeline.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-10-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-10-5 — Notifications and dedupe
- Phase: SK-10 — Engagement and governance P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-10-5: Notifications and dedupe.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Notifications and dedupe.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-10-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-10-6 — Append-only audit
- Phase: SK-10 — Engagement and governance P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-10-6: Append-only audit.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Append-only audit.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-10-6
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-11-1 — Deterministic hotspot scoring
- Phase: SK-11 — Intelligence and AI P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-11-1: Deterministic hotspot scoring.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Deterministic hotspot scoring.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-11-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-11-2 — ETA unavailable fallback
- Phase: SK-11 — Intelligence and AI P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-11-2: ETA unavailable fallback.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: ETA unavailable fallback.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-11-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-11-3 — Bounded analytics
- Phase: SK-11 — Intelligence and AI P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-11-3: Bounded analytics.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Bounded analytics.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-11-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-11-4 — Approved-enum classification
- Phase: SK-11 — Intelligence and AI P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-11-4: Approved-enum classification.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Approved-enum classification.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-11-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-11-5 — Roman Urdu editable draft
- Phase: SK-11 — Intelligence and AI P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-11-5: Roman Urdu editable draft.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Roman Urdu editable draft.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-11-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-11-6 — Deterministic team ranking plus AI explanation
- Phase: SK-11 — Intelligence and AI P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-11-6: Deterministic team ranking plus AI explanation.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Deterministic team ranking plus AI explanation.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-11-6
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-11-7 — Aggregated hotspot insight
- Phase: SK-11 — Intelligence and AI P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-11-7: Aggregated hotspot insight.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Aggregated hotspot insight.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-11-7
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-11-8 — Optional duplicate similarity
- Phase: SK-11 — Intelligence and AI P2
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-11-8: Optional duplicate similarity.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Optional duplicate similarity.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-11-8
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-12-1 — Route-wide IDOR and role review
- Phase: SK-12 — Hardening and final audit
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-12-1: Route-wide IDOR and role review.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Route-wide IDOR and role review.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-12-1
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-12-2 — Upload/token/log hardening
- Phase: SK-12 — Hardening and final audit
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-12-2: Upload/token/log hardening.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Upload/token/log hardening.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-12-2
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-12-3 — Indexes and bounded-query audit
- Phase: SK-12 — Hardening and final audit
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-12-3: Indexes and bounded-query audit.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Indexes and bounded-query audit.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-12-3
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-12-4 — Location retention and public privacy
- Phase: SK-12 — Hardening and final audit
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-12-4: Location retention and public privacy.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Location retention and public privacy.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-12-4
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-12-5 — Backup/restore runbook
- Phase: SK-12 — Hardening and final audit
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-12-5: Backup/restore runbook.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Backup/restore runbook.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-12-5
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-12-6 — OpenAPI and feature traceability
- Phase: SK-12 — Hardening and final audit
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-12-6: OpenAPI and feature traceability.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: OpenAPI and feature traceability.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-12-6
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

### TASK SK-12-7 — Final regression and release report
- Phase: SK-12 — Hardening and final audit
- Role: Senior/Staff backend engineer; task-scoped implementation.
- Depends on: prior phase exit gate; earlier tasks in this phase in strict order.
- Unblocks: next numbered task; final task unblocks phase exit review.

```text
You are implementing Saaf Karachi task SK-12-7: Final regression and release report.
AUTHORITY: Read the locked plan sections and this file's global rules. Plan is source of truth.
PREREQUISITES: Verify earlier task handoff, current branch, git status, package scripts and test setup.
RECON:
  1. Inspect branch/status and preserve uncommitted work.
  2. Locate current related routes, controllers, services, models, adapters, middleware and tests.
  3. Read relevant callers and established patterns; do not broadly refactor unrelated modules.
  4. Compare current code to locked plan; report behavior/contract drift before changing it.
  5. List intended files and focused tests before implementation.
IMPLEMENT:
  1. Complete only this scope: Final regression and release report.
  2. Reuse existing abstractions where they meet the plan; avoid duplicate rule implementations.
  3. Validate all external inputs before service logic and keep controllers thin.
  4. Enforce role, ownership, team and state constraints in backend service/query logic.
  5. Add only plan-authorized fields/indexes/routes required by this task.
  6. Keep /api/v1 response envelope, error codes, privacy and compatibility consistent.
  7. Handle concurrency, idempotency and external-provider failure where applicable.
  8. Do not expose incomplete endpoints, placeholder success or future-phase stubs.
TESTS:
  1. Add focused unit tests for pure rules, validation and transition decisions.
  2. Add integration/API tests for persistence, authorization, ownership and contract when applicable.
  3. Cover success, malformed input, missing auth, wrong role, foreign resource, conflict and failure behavior.
  4. For race-sensitive behavior, test concurrent attempts or atomic-update invariants.
  5. Use deterministic fixtures, isolated test configuration and no production database.
  6. Run targeted tests, then available typecheck, lint and build; record exact commands and exit codes.
SECURITY REVIEW: no client-controlled actor/role/team/status; no unbounded list/radius/date/upload; no PII logs; no raw secrets/tokens; no weakened tests.
DO NOT: start next task; commit/push/deploy; run production seed/migration/delete/restart; guess a missing business rule.
ACCEPTANCE:
  [ ] Task scope matches locked plan only
  [ ] Complete implementation; no exposed TODO/placeholder route
  [ ] Server-side authorization and ownership enforced
  [ ] Success and failure contract matches plan
  [ ] Happy path and negative/security tests added
  [ ] Required commands actually executed; exit codes reported
  [ ] Diff contains no secret, unrelated refactor or accidental artifact
HANDOFF: report whether next task prerequisites are satisfied and list any unresolved blocker.
DONE REPORT:
  ## Task SK-12-7
  Status: PASS / FAIL / BLOCKED
  Files: path + purpose
  Behavior: concise summary
  Tests: exact command, exit code, result; unrun = NOT RUN
  Acceptance: checklist with evidence
  Manual verification: exact steps or not performed
  Blockers/decisions: evidence and impact
  Deferred: unrelated issues
  Handoff: next task readiness
```

## 8. Cross-cutting acceptance matrix
### Auth/roles
- [ ] Citizen cannot self-select staff/admin role
- [ ] Duplicate normalized email returns 409
- [ ] Wrong email/password same public error
- [ ] Protected route without auth returns 401
- [ ] Citizen denied staff/admin route
- [ ] Inactive/suspended behavior matches plan
### Ownership/privacy
- [ ] Citizen reads own request only
- [ ] Foreign request/job hidden with 404 where specified
- [ ] Team Head sees own team's jobs only
- [ ] Team Head cannot verify own work
- [ ] Public map excludes reporter identity/private data
### State/concurrency
- [ ] Two simultaneous claims yield one winner
- [ ] Release only by claimant
- [ ] Done requires after-photo evidence
- [ ] Invalid transition returns 409
- [ ] Expected-state update prevents stale mutation
- [ ] Retry creates exactly one Request and Job
### Upload/providers
- [ ] Oversize upload 413
- [ ] Unsupported media 415
- [ ] EXIF/GPS stripped
- [ ] Storage failure safely handles orphan
- [ ] Weather failure returns UNKNOWN and places
- [ ] Gemini invalid output rejected; report remains usable
### Bounds
- [ ] Pagination server maximum
- [ ] Radius default/max enforced
- [ ] Duplicates exactly 100m/72h/category/unresolved/max 5
- [ ] Analytics range bounded
- [ ] GeoJSON coordinates validated
### P2 operations
- [ ] Refresh reuse revokes session family
- [ ] Invite/reset tokens hashed and expiring
- [ ] Assignment checks team/vehicle/capacity
- [ ] Reject/rework reason required
- [ ] Unique review prevents duplicates
- [ ] Notification dedupe and owner-only read

## 9. API, data and state discipline
- Use the plan's endpoint catalogue, role gates, envelope and HTTP/error mapping; do not create a parallel contract.
- Register static routes before /:id routes (nearby, claimed, mine, duplicates).
- OpenAPI documents implemented routes only; contract changes require source-plan amendment first.
- User email is lowercase/unique; passwordHash is select:false.
- Media records track owner, verified metadata, purpose and attachment/orphan cleanup.
- Request citizenId comes from auth; location is GeoJSON Point [lng,lat].
- Report creation and request/job linking remain transactionally consistent and idempotent.
- Every job transition has a named endpoint; no generic status PATCH.
- Every transition writes History with actor/from/to/note as applicable.
- Claim only eligible garbage report jobs; exclude hazardous and pickup; expiry 24h; max 3 active claims.
- Team eligibility checks active/available, zone, workload conflicts, vehicle status and capacity.
- Link only eligible open requests/jobs; empty source job becomes CANCELLED and history remains.
- Demo places are labeled; never imply fake water/shade points are verified facilities.
- Audit log is append-only. Team location history retention cannot exceed seven days.

## 10. Definition of Done
### P0 submission-safe
- [ ] Register/login/me
- [ ] Photo+location garbage report with exactly one Request and OPEN Job
- [ ] Nearby jobs bounded by radius and pagination
- [ ] Volunteer claim/release/done with after-photo proof
- [ ] Race-safe claim, hazardous/pickup exclusion and max active claims
- [ ] Heat level/feels-like/advice plus nearby water/shade
- [ ] Weather failure UNKNOWN while places still return
- [ ] Simulation only with DEMO_MODE=true
- [ ] Idempotent demo seed blocked in production
- [ ] Health/readiness, docs, P0 E2E and approved deployment readiness
### P1
- [ ] Gemini recyclable detection validated and graceful failure
- [ ] Refresh rotation/reuse handling/logout
- [ ] Duplicate suggestions locked constraints
- [ ] Privacy-safe public map
- [ ] Admin places CRUD
- [ ] OpenAPI implemented endpoints only
### P2
- [ ] Pickup, comments, review and timeline
- [ ] Staff invite and recovery
- [ ] Teams, vehicles, zones, review/link
- [ ] Assignment and team accept/start/complete/verify/rework/reopen
- [ ] Duty location and operational map
- [ ] Notifications, audit and analytics
- [ ] Hotspots, ETA and AI extras
- [ ] Hardening, indexes and backup/restore runbook

## 11. Final report template
```markdown
# Saaf Karachi Backend Execution Summary
Plan: v3 Locked | Branch: | Completed tasks: | Blocked/skipped tasks:
## P0 Gate
- Report/photo/location: 
- Volunteer flow: 
- Heat/water/shade: 
- P0 E2E: 
- Deployment: approval status and evidence
## Tests
| Command | Exit code | Result |
|---|---:|---|
## Security/privacy
- IDOR/roles: | uploads/tokens/logs: | public map/location retention:
## Files/API changes
-
## Blockers/decisions
-
## Deferred backlog
-
## Next recommended phase
```

## 12. Phase exit review sheets
### SK-0 exit review — Recon, decisions and baseline
- [ ] Repo/stack reconnaissance delivered and evidenced
- [ ] Plan-to-repo drift report delivered and evidenced
- [ ] Branch and baseline checks delivered and evidenced
- [ ] Relevant unit tests pass
- [ ] Integration tests pass or are honestly BLOCKED
- [ ] Typecheck/lint/build run and results recorded
- [ ] API/data contracts align with locked plan
- [ ] No secrets, unsafe logs, unbounded query or unscoped access
- [ ] Git diff reviewed; unrelated changes preserved
- [ ] Handoff complete; next phase not started without gate

### SK-1 exit review — Foundation
- [ ] Strict TypeScript structure delivered and evidenced
- [ ] Environment validation delivered and evidenced
- [ ] Mongo lifecycle and indexes delivered and evidenced
- [ ] Express middleware/security/logging delivered and evidenced
- [ ] Errors, validation, envelopes and health delivered and evidenced
- [ ] Relevant unit tests pass
- [ ] Integration tests pass or are honestly BLOCKED
- [ ] Typecheck/lint/build run and results recorded
- [ ] API/data contracts align with locked plan
- [ ] No secrets, unsafe logs, unbounded query or unscoped access
- [ ] Git diff reviewed; unrelated changes preserved
- [ ] Handoff complete; next phase not started without gate

### SK-2 exit review — Auth P0
- [ ] User schema and indexes delivered and evidenced
- [ ] Citizen register delivered and evidenced
- [ ] Login and access token delivered and evidenced
- [ ] Me endpoint and auth/role middleware delivered and evidenced
- [ ] Auth rate limits and regression delivered and evidenced
- [ ] Relevant unit tests pass
- [ ] Integration tests pass or are honestly BLOCKED
- [ ] Typecheck/lint/build run and results recorded
- [ ] API/data contracts align with locked plan
- [ ] No secrets, unsafe logs, unbounded query or unscoped access
- [ ] Git diff reviewed; unrelated changes preserved
- [ ] Handoff complete; next phase not started without gate

### SK-3 exit review — Report and job core P0
- [ ] Storage adapter and media schema delivered and evidenced
- [ ] Safe image upload validation delivered and evidenced
- [ ] Request/Job schemas and indexes delivered and evidenced
- [ ] Transactional report create and idempotency delivered and evidenced
- [ ] My requests and owner detail delivered and evidenced
- [ ] Nearby jobs and bounded pagination delivered and evidenced
- [ ] Failure compensation and integration tests delivered and evidenced
- [ ] Relevant unit tests pass
- [ ] Integration tests pass or are honestly BLOCKED
- [ ] Typecheck/lint/build run and results recorded
- [ ] API/data contracts align with locked plan
- [ ] No secrets, unsafe logs, unbounded query or unscoped access
- [ ] Git diff reviewed; unrelated changes preserved
- [ ] Handoff complete; next phase not started without gate

### SK-4 exit review — Volunteer lifecycle P0
- [ ] Transition service and history delivered and evidenced
- [ ] Atomic claim with expiry delivered and evidenced
- [ ] Max three active claims delivered and evidenced
- [ ] Owner-only release delivered and evidenced
- [ ] After-photo done and request resolution delivered and evidenced
- [ ] Expiry recovery and concurrency tests delivered and evidenced
- [ ] Relevant unit tests pass
- [ ] Integration tests pass or are honestly BLOCKED
- [ ] Typecheck/lint/build run and results recorded
- [ ] API/data contracts align with locked plan
- [ ] No secrets, unsafe logs, unbounded query or unscoped access
- [ ] Git diff reviewed; unrelated changes preserved
- [ ] Handoff complete; next phase not started without gate

### SK-5 exit review — Heat and places P0
- [ ] Place model/indexes delivered and evidenced
- [ ] Idempotent safe demo seed delivered and evidenced
- [ ] Open-Meteo adapter/cache/timeout delivered and evidenced
- [ ] Locked heat thresholds and advice delivered and evidenced
- [ ] Heat endpoint provider fallback delivered and evidenced
- [ ] Nearby water/shade sorted results delivered and evidenced
- [ ] Demo simulation guard delivered and evidenced
- [ ] Relevant unit tests pass
- [ ] Integration tests pass or are honestly BLOCKED
- [ ] Typecheck/lint/build run and results recorded
- [ ] API/data contracts align with locked plan
- [ ] No secrets, unsafe logs, unbounded query or unscoped access
- [ ] Git diff reviewed; unrelated changes preserved
- [ ] Handoff complete; next phase not started without gate

### SK-6 exit review — P0 golden path and release
- [ ] P0 report-to-done E2E delivered and evidenced
- [ ] Heat/places E2E delivered and evidenced
- [ ] P0 API docs and local runbook delivered and evidenced
- [ ] Production readiness and rollback plan delivered and evidenced
- [ ] Deployment approval-gated task delivered and evidenced
- [ ] Relevant unit tests pass
- [ ] Integration tests pass or are honestly BLOCKED
- [ ] Typecheck/lint/build run and results recorded
- [ ] API/data contracts align with locked plan
- [ ] No secrets, unsafe logs, unbounded query or unscoped access
- [ ] Git diff reviewed; unrelated changes preserved
- [ ] Handoff complete; next phase not started without gate

### SK-7 exit review — P1 boosters
- [ ] Gemini recyclable detection delivered and evidenced
- [ ] Refresh rotation and logout delivered and evidenced
- [ ] Duplicate suggestions delivered and evidenced
- [ ] Privacy-safe public map delivered and evidenced
- [ ] Admin places CRUD delivered and evidenced
- [ ] OpenAPI implemented-route audit delivered and evidenced
- [ ] Relevant unit tests pass
- [ ] Integration tests pass or are honestly BLOCKED
- [ ] Typecheck/lint/build run and results recorded
- [ ] API/data contracts align with locked plan
- [ ] No secrets, unsafe logs, unbounded query or unscoped access
- [ ] Git diff reviewed; unrelated changes preserved
- [ ] Handoff complete; next phase not started without gate

### SK-8 exit review — Staff and operations setup P2
- [ ] Staff invite/activation delivered and evidenced
- [ ] Password recovery delivered and evidenced
- [ ] Teams CRUD and Team Head constraints delivered and evidenced
- [ ] Vehicles CRUD delivered and evidenced
- [ ] GeoJSON service zones delivered and evidenced
- [ ] Request review approve/reject delivered and evidenced
- [ ] Link requests and jobs delivered and evidenced
- [ ] Relevant unit tests pass
- [ ] Integration tests pass or are honestly BLOCKED
- [ ] Typecheck/lint/build run and results recorded
- [ ] API/data contracts align with locked plan
- [ ] No secrets, unsafe logs, unbounded query or unscoped access
- [ ] Git diff reviewed; unrelated changes preserved
- [ ] Handoff complete; next phase not started without gate

### SK-9 exit review — Municipal team workflow P2
- [ ] Eligibility and exclusion reasons delivered and evidenced
- [ ] Assign/reassign/unassign delivered and evidenced
- [ ] Accept and start delivered and evidenced
- [ ] Evidence and completion delivered and evidenced
- [ ] Verify/rework delivered and evidenced
- [ ] Reopen and state consistency delivered and evidenced
- [ ] Duty location and admin map delivered and evidenced
- [ ] Relevant unit tests pass
- [ ] Integration tests pass or are honestly BLOCKED
- [ ] Typecheck/lint/build run and results recorded
- [ ] API/data contracts align with locked plan
- [ ] No secrets, unsafe logs, unbounded query or unscoped access
- [ ] Git diff reviewed; unrelated changes preserved
- [ ] Handoff complete; next phase not started without gate

### SK-10 exit review — Engagement and governance P2
- [ ] Pickup requests delivered and evidenced
- [ ] Comments delivered and evidenced
- [ ] One-time review delivered and evidenced
- [ ] Citizen-safe timeline delivered and evidenced
- [ ] Notifications and dedupe delivered and evidenced
- [ ] Append-only audit delivered and evidenced
- [ ] Relevant unit tests pass
- [ ] Integration tests pass or are honestly BLOCKED
- [ ] Typecheck/lint/build run and results recorded
- [ ] API/data contracts align with locked plan
- [ ] No secrets, unsafe logs, unbounded query or unscoped access
- [ ] Git diff reviewed; unrelated changes preserved
- [ ] Handoff complete; next phase not started without gate

### SK-11 exit review — Intelligence and AI P2
- [ ] Deterministic hotspot scoring delivered and evidenced
- [ ] ETA unavailable fallback delivered and evidenced
- [ ] Bounded analytics delivered and evidenced
- [ ] Approved-enum classification delivered and evidenced
- [ ] Roman Urdu editable draft delivered and evidenced
- [ ] Deterministic team ranking plus AI explanation delivered and evidenced
- [ ] Aggregated hotspot insight delivered and evidenced
- [ ] Optional duplicate similarity delivered and evidenced
- [ ] Relevant unit tests pass
- [ ] Integration tests pass or are honestly BLOCKED
- [ ] Typecheck/lint/build run and results recorded
- [ ] API/data contracts align with locked plan
- [ ] No secrets, unsafe logs, unbounded query or unscoped access
- [ ] Git diff reviewed; unrelated changes preserved
- [ ] Handoff complete; next phase not started without gate

### SK-12 exit review — Hardening and final audit
- [ ] Route-wide IDOR and role review delivered and evidenced
- [ ] Upload/token/log hardening delivered and evidenced
- [ ] Indexes and bounded-query audit delivered and evidenced
- [ ] Location retention and public privacy delivered and evidenced
- [ ] Backup/restore runbook delivered and evidenced
- [ ] OpenAPI and feature traceability delivered and evidenced
- [ ] Final regression and release report delivered and evidenced
- [ ] Relevant unit tests pass
- [ ] Integration tests pass or are honestly BLOCKED
- [ ] Typecheck/lint/build run and results recorded
- [ ] API/data contracts align with locked plan
- [ ] No secrets, unsafe logs, unbounded query or unscoped access
- [ ] Git diff reviewed; unrelated changes preserved
- [ ] Handoff complete; next phase not started without gate

## 13. Agent self-audit before DONE
- [ ] Did I read the full relevant plan sections?
- [ ] Did I inspect existing code rather than assume a blank repo?
- [ ] Did I preserve user changes?
- [ ] Did I implement only assigned task?
- [ ] Are inputs validated before service logic?
- [ ] Are roles and ownership enforced server-side?
- [ ] Does every sensitive route have a denial test?
- [ ] Are transitions protected from concurrent stale writes?
- [ ] Are transactions used only on supported topology?
- [ ] Are indexes matched to query filters/sorts?
- [ ] Are list/radius/date/upload bounds enforced?
- [ ] Are image bytes checked and metadata stripped?
- [ ] Are provider failures graceful?
- [ ] Are AI suggestions validated and never auto-submitted?
- [ ] Are demo data and simulation guarded?
- [ ] Do public serializers omit private fields?
- [ ] Are one-time tokens stored only as hashes?
- [ ] Are logs redacted and production errors sanitized?
- [ ] Did I run every required command and record exit code?
- [ ] Did I distinguish NOT RUN/BLOCKED/FAIL/PASS?
- [ ] Did I review diff for scope creep, TODOs and secrets?
- [ ] Did I avoid commit/push/deploy without approval?
- [ ] Can next task start from my handoff without guessing?

## 14. Plan section traceability
| Phase | Locked plan areas |
|---|---|
| SK-0 | Scope lock, development plan, repository baseline |
| SK-1 | Architecture, environment, security, health/readiness |
| SK-2 | Roles, auth catalogue, User/Session models, auth APIs |
| SK-3 | Requests, Media/Request/Job models, indexes, request APIs |
| SK-4 | Volunteer flow, Job state machine, History, claim rules |
| SK-5 | Heat/Places, Place model, Open-Meteo, thresholds and radius |
| SK-6 | P0 golden path, testing, demo, P0 Definition of Done |
| SK-7 | AI/P1, duplicate rules, public map, places CRUD, OpenAPI |
| SK-8 | Staff access, teams, vehicles, zones, review/link endpoints |
| SK-9 | Team operations, eligibility, assignment and verification states |
| SK-10 | Pickup/comments/reviews/timeline/notifications/audit |
| SK-11 | Hotspots/ETA/analytics/classification/complaint/recommendations |
| SK-12 | Security, scale, environment, tests and backup runbook |

## 15. Stop conditions
- STOP and report: Plan omits a required business rule or endpoint behavior
- STOP and report: Repository conflicts with plan and resolution changes product behavior
- STOP and report: Baseline test red unrelated to task
- STOP and report: Required test infrastructure unavailable
- STOP and report: Branch/base branch unclear or destructive git action needed
- STOP and report: Task implies production migration/deploy/restart without approval
- STOP and report: Security/privacy invariant cannot be met within task scope
- STOP and report: Task would require unapproved later-phase feature

## 16. Completion pledge
Deliver complete, tested, scope-controlled work—not half-wired routes, fake success, silent assumptions or aspirational docs. Every task ends with evidence, honest status and a clear handoff.

