const assert = require("node:assert/strict");
const test = require("node:test");
const { withoutQuery } = require("../../src/common/logger/http");
const { CLAIM_DURATION_MS, getClaimExpiry, isClaimable } = require("../../src/modules/jobs/job.rules");

const now = new Date("2026-12-25T09:00:00Z");
const ago = (ms) => new Date(now.getTime() - ms);
const job = (overrides) => ({ kind: "GARBAGE_REPORT", category: "HOUSEHOLD", status: "OPEN", ...overrides });

test("only open or expired garbage jobs are claimable", () => {
  assert.equal(isClaimable(job(), now), true);
  assert.equal(isClaimable(job({ category: "HAZARDOUS" }), now), false);
  assert.equal(isClaimable(job({ kind: "PICKUP" }), now), false);
  for (const status of ["DONE", "ASSIGNED", "CANCELLED", "VERIFIED"]) {
    assert.equal(isClaimable(job({ status }), now), false, status);
  }
});

test("a claim expires at exactly 24 hours", () => {
  const claimed = (ms) => job({ status: "CLAIMED", claimedAt: ago(ms) });
  assert.equal(isClaimable(claimed(CLAIM_DURATION_MS - 1), now), false);
  assert.equal(isClaimable(claimed(CLAIM_DURATION_MS), now), true);
  assert.deepEqual(getClaimExpiry(claimed(CLAIM_DURATION_MS)), now);
  assert.equal(getClaimExpiry(job()), null);
});

test("request logs do not contain query strings", () => {
  const logged = withoutQuery({ id: "1", url: "/api/v1/jobs/nearby?lat=24.9&lng=67.1", query: { lat: "24.9" } });
  assert.equal(JSON.stringify(logged), '{"id":"1","url":"/api/v1/jobs/nearby"}');
});
