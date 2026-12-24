const assert = require("node:assert/strict");
const test = require("node:test");
const { JOB_STATUSES } = require("../../src/modules/jobs/job.constants");
const { canTransition } = require("../../src/modules/jobs/job.transitions");

// Written out from plan G2, independently of the implementation.
const ALLOWED = [
  "OPEN>CLAIMED", "CLAIMED>DONE", "CLAIMED>OPEN", "DONE>OPEN",
  "OPEN>ASSIGNED", "ASSIGNED>ACCEPTED", "ACCEPTED>IN_PROGRESS", "IN_PROGRESS>AWAITING_VERIFICATION",
  "AWAITING_VERIFICATION>VERIFIED", "AWAITING_VERIFICATION>REWORK", "REWORK>IN_PROGRESS",
  "ASSIGNED>OPEN", "OPEN>CANCELLED",
];

test("exactly the transitions in plan G2 are allowed", () => {
  const statuses = Object.values(JOB_STATUSES);
  const actual = statuses.flatMap((from) =>
    statuses.filter((to) => canTransition(from, to)).map((to) => `${from}>${to}`),
  );
  assert.deepEqual(actual.sort(), [...ALLOWED].sort());
  assert.equal(canTransition("UNKNOWN", "OPEN"), false);
});
