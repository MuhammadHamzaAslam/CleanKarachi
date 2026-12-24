# SK-0 Execution Checklist

Prepared from the locked backend plan and the complete SK-0 task definitions.

1. **SK-0-1 — Repo/stack reconnaissance**
   - Objective: inspect the repository, stack, existing patterns, scripts, tests, and plan/repository drift.
   - Expected implementation: reconnaissance only; record intended files/tests and do not expose routes or add feature code.
   - Acceptance/verification: current branch and status verified; relevant code and conventions inspected; drift and blockers documented; available typecheck, lint, build, and test commands executed.
   - Dependencies: reviewed locked backend plan and execution prompt; no earlier phase work.

2. **SK-0-2 — Plan-to-repo drift report**
   - Objective: produce an evidence-based report of locked-plan contracts that are absent or inconsistent in the repository.
   - Expected implementation: report-only changes unless a documented drift report requires a minimal report artifact; no feature implementation.
   - Acceptance/verification: every material drift is tied to a plan section and repository evidence; unresolved decisions are explicit; baseline checks are recorded.
   - Dependencies: completed and committed/pushed SK-0-1 handoff.

3. **SK-0-3 — Branch and baseline checks**
   - Objective: verify the approved work branch, clean task boundary, baseline scripts, and final SK-0 handoff state.
   - Expected implementation: branch/baseline report only; no feature implementation or production operation.
   - Acceptance/verification: work branch is active; commits are isolated; required checks and working-tree status are recorded; SK-0 exit blockers are explicit.
   - Dependencies: completed and committed/pushed SK-0-2 handoff.

## Contract amendment check

CG-01 through CG-11 and CG-17 are referenced by the user instruction but are not defined in the supplied execution prompt, backend plan, or available repository files. They cannot be compared for conflicts or implemented until their source definitions are supplied.
