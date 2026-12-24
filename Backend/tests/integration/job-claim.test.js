const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { startTestApi } = require("../support/test-api");
const { HOUR, ageClaim, createJob, hoursAgo, jobHistory } = require("../support/jobs");
const { createAccount } = require("../support/reports");

let api;
let Job;
let History;

before(async () => {
  api = await startTestApi();
  ({ Job } = require("../../src/modules/jobs/job.model"));
  ({ History } = require("../../src/modules/history/history.model"));
});

after(() => api?.stop());

const claim = (jobId, account) => api.request("POST", `/api/v1/jobs/${jobId}/claim`, { token: account?.token });
const assertError = (result, status, code) =>
  assert.deepEqual([result.status, result.body.error?.code], [status, code]);

test("a citizen claims an open job for 24 hours", async () => {
  const [job, volunteer] = [await createJob(), await createAccount()];
  const { status, body } = await claim(job.id, volunteer);

  assert.equal(status, 200);
  assert.deepEqual(
    [body.data.id, body.data.status, body.data.claimedByMe, body.data.claimable],
    [job.id, "CLAIMED", true, false],
  );
  const stored = await Job.findById(job.id).lean();
  assert.deepEqual([String(stored.volunteerId), stored.assigneeType, stored.version], [volunteer.id, "VOLUNTEER", 1]);
  assert.equal(Date.parse(body.data.claimExpiresAt), stored.claimedAt.getTime() + 24 * HOUR);
  assert.deepEqual(await jobHistory(job.id), [{ step: "OPEN>CLAIMED", actorId: volunteer.id }]);
});

test("ten volunteers claiming in parallel produce exactly one owner", async () => {
  const job = await createJob();
  const volunteers = await Promise.all(Array.from({ length: 10 }, () => createAccount()));
  const results = await Promise.all(volunteers.map((volunteer) => claim(job.id, volunteer)));

  const winners = volunteers.filter((_volunteer, index) => results[index].status === 200);
  assert.equal(winners.length, 1);
  for (const result of results.filter((item) => item.status !== 200)) {
    assertError(result, 409, "JOB_ALREADY_CLAIMED");
  }
  assert.equal(String((await Job.findById(job.id)).volunteerId), winners[0].id);
  assert.equal((await jobHistory(job.id)).length, 1);
});

test("claiming twice is refused and keeps the original expiry", async () => {
  const [job, volunteer] = [await createJob(), await createAccount()];
  await claim(job.id, volunteer);
  await ageClaim(job.id, 5);
  const before = await Job.findById(job.id).lean();
  assertError(await claim(job.id, volunteer), 409, "JOB_ALREADY_CLAIMED");
  assert.deepEqual(await Job.findById(job.id).lean(), before);
});

test("an expired claim passes to the next volunteer, with both steps in history", async () => {
  const [job, first, second] = [await createJob(), await createAccount(), await createAccount()];
  await claim(job.id, first);
  await ageClaim(job.id, 23.9);
  assertError(await claim(job.id, second), 409, "JOB_ALREADY_CLAIMED");

  await ageClaim(job.id, 24);
  assert.equal((await claim(job.id, second)).status, 200);
  assert.equal(String((await Job.findById(job.id)).volunteerId), second.id);
  assert.deepEqual(await jobHistory(job.id), [
    { step: "OPEN>CLAIMED", actorId: first.id },
    { step: "CLAIMED>OPEN", actorId: null, note: "Claim expired" },
    { step: "OPEN>CLAIMED", actorId: second.id },
  ]);
});

test("hazardous, pickup and finished jobs cannot be claimed", async () => {
  const volunteer = await createAccount();
  for (const [overrides, code] of [
    [{ category: "HAZARDOUS" }, "JOB_NOT_CLAIMABLE"],
    [{ kind: "PICKUP" }, "JOB_NOT_CLAIMABLE"],
    [{ category: "HAZARDOUS", status: "CLAIMED", claimedAt: hoursAgo(30) }, "JOB_NOT_CLAIMABLE"],
    [{ status: "DONE" }, "INVALID_TRANSITION"],
    [{ status: "ASSIGNED" }, "INVALID_TRANSITION"],
    [{ status: "CANCELLED" }, "INVALID_TRANSITION"],
  ]) {
    const job = await createJob(overrides);
    assertError(await claim(job.id, volunteer), 409, code);
    assert.equal((await Job.findById(job.id)).version, 0);
  }
});

test("requires a signed-in citizen and an existing job", async () => {
  const job = await createJob();
  assertError(await claim(job.id), 401, "UNAUTHENTICATED");
  for (const role of ["TEAM_HEAD", "SUPERVISOR", "ADMIN"]) {
    assertError(await claim(job.id, await createAccount({ role })), 403, "FORBIDDEN");
  }
  const volunteer = await createAccount();
  assertError(await claim("507f1f77bcf86cd799439011", volunteer), 404, "NOT_FOUND");
  assertError(await claim("not-an-id", volunteer), 400, "VALIDATION_ERROR");
  assert.equal((await Job.findById(job.id)).status, "OPEN");
});

test("a failed write leaves the job open", async (t) => {
  const [job, volunteer] = [await createJob(), await createAccount()];
  t.mock.method(History, "insertMany", async () => {
    throw new Error("write failed");
  });
  assertError(await claim(job.id, volunteer), 500, "INTERNAL_ERROR");
  const stored = await Job.findById(job.id).lean();
  assert.deepEqual([stored.status, stored.volunteerId, stored.version], ["OPEN", undefined, 0]);
});
