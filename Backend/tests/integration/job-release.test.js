const assert = require("node:assert/strict");
const { after, before, beforeEach, test } = require("node:test");
const { startTestApi } = require("../support/test-api");
const { ageClaim, createJob, jobHistory } = require("../support/jobs");
const { createAccount } = require("../support/reports");

let api;
let Job;
let User;
let owner;
let other;
let job;

before(async () => {
  api = await startTestApi();
  ({ Job } = require("../../src/modules/jobs/job.model"));
  ({ User } = require("../../src/modules/users/user.model"));
});

after(() => api?.stop());

const act = (action, account, id = job.id) =>
  api.request("POST", `/api/v1/jobs/${id}/${action}`, { token: account?.token });
const counter = async (account) => (await User.findById(account.id).lean()).activeClaims;
const assertError = (result, status, code) =>
  assert.deepEqual([result.status, result.body.error?.code], [status, code]);

beforeEach(async () => {
  [owner, other, job] = [await createAccount(), await createAccount(), await createJob()];
  await act("claim", owner);
});

test("the owner releases a claim, which reopens the job and frees the slot", async () => {
  const { status, body } = await act("release", owner);
  assert.equal(status, 200);
  assert.deepEqual(
    [body.data.status, body.data.claimable, body.data.claimedByMe, body.data.claimExpiresAt],
    ["OPEN", true, false, null],
  );
  const stored = await Job.findById(job.id).lean();
  assert.deepEqual([stored.volunteerId, stored.claimedAt, stored.assigneeType], [undefined, undefined, null]);
  assert.equal(await counter(owner), 0);
  assert.deepEqual((await jobHistory(job.id)).at(-1), { step: "CLAIMED>OPEN", actorId: owner.id });
  assert.equal((await act("claim", other)).status, 200);
});

test("nobody else can release the claim", async () => {
  const before = await Job.findById(job.id).lean();
  assertError(await act("release", other), 409, "INVALID_TRANSITION");
  assertError(await act("release", await createAccount({ role: "ADMIN" })), 403, "FORBIDDEN");
  assertError(await act("release"), 401, "UNAUTHENTICATED");
  assert.deepEqual(await Job.findById(job.id).lean(), before);
  assert.deepEqual([await counter(owner), await counter(other)], [1, 0]);
});

test("parallel and repeated releases count once", async () => {
  const second = await createJob();
  await act("claim", owner, second.id);
  const results = await Promise.all(Array.from({ length: 5 }, () => act("release", owner)));
  assert.deepEqual(results.map((result) => result.status).sort(), [200, 409, 409, 409, 409]);
  assertError(await act("release", owner), 409, "INVALID_TRANSITION");
  assert.equal(await counter(owner), 1);
  assert.equal((await jobHistory(job.id)).length, 2);
});

test("a claim that expired and moved on cannot be released by its old owner", async () => {
  await ageClaim(job.id, 25);
  assertError(await act("release", owner), 409, "INVALID_TRANSITION");
  await act("claim", other);
  assertError(await act("release", owner), 409, "INVALID_TRANSITION");
  assert.equal(String((await Job.findById(job.id)).volunteerId), other.id);
  assert.equal(await counter(other), 1);
});

test("open, finished, missing and malformed jobs are refused", async () => {
  assertError(await act("release", owner, (await createJob()).id), 409, "INVALID_TRANSITION");
  const done = await createJob({ status: "DONE", volunteerId: owner.id, claimedAt: new Date() });
  assertError(await act("release", owner, done.id), 409, "INVALID_TRANSITION");
  assertError(await act("release", owner, "507f1f77bcf86cd799439011"), 404, "NOT_FOUND");
  assertError(await act("release", owner, "nope"), 400, "VALIDATION_ERROR");
});

test("a failed write keeps the claim and the slot", async (t) => {
  t.mock.method(User, "updateOne", async () => {
    throw new Error("write failed");
  });
  assertError(await act("release", owner), 500, "INTERNAL_ERROR");
  t.mock.restoreAll();
  assert.equal((await Job.findById(job.id)).status, "CLAIMED");
  assert.equal(await counter(owner), 1);
  assert.equal((await jobHistory(job.id)).length, 1);
});
