const assert = require("node:assert/strict");
const { after, before, beforeEach, mock, test } = require("node:test");
const { startTestApi } = require("../support/test-api");
const { createAccount, mockStorage, postReport, reportFields } = require("../support/reports");

const HOUR = 60 * 60 * 1000;
let api;
let Job;
let Media;
let volunteer;
let other;

before(async () => {
  api = await startTestApi();
  ({ Job } = require("../../src/modules/jobs/job.model"));
  ({ Media } = require("../../src/modules/media/media.model"));
  mockStorage();
  [volunteer, other] = [await createAccount(), await createAccount()];
});

after(async () => {
  mock.restoreAll();
  await api?.stop();
});

beforeEach(() => Job.deleteMany({}));

const hoursAgo = (hours) => new Date(Date.now() - hours * HOUR);
const addJob = (overrides = {}) =>
  Job.create({
    requestIds: [],
    kind: "GARBAGE_REPORT",
    category: "HOUSEHOLD",
    location: { type: "Point", coordinates: [67.11, 24.93] },
    ...overrides,
  });
const claimedBy = (account, hours) => ({ status: "CLAIMED", volunteerId: account.id, claimedAt: hoursAgo(hours) });
const get = (path, token = volunteer.token) => api.request("GET", `/api/v1/jobs/${path}`, { token });
const ids = (result) => result.body.data.map((job) => job.id);

test("any citizen sees an open job in the CG-03 shape without the reporter", async () => {
  const reporter = await createAccount({ name: "Secret Reporter" });
  const { body: created } = await postReport(api, reporter.token, reportFields({ description: "Corner par" }));
  const { status, body } = await get(created.data.jobId);
  assert.equal(status, 200);
  assert.deepEqual(Object.keys(body.data).sort(), [
    "category", "claimExpiresAt", "claimable", "claimedByMe", "createdAt", "description",
    "id", "kind", "location", "photos", "priority", "status",
  ]);
  assert.equal(body.data.description, "Corner par");
  assert.equal(body.data.claimable, true);
  const text = JSON.stringify(body);
  for (const secret of [reporter.id, reporter.email, "Secret Reporter"]) assert.equal(text.includes(secret), false);
});

test("an active claim is visible only to its owner", async () => {
  const claimedAt = hoursAgo(1);
  const job = await addJob({ ...claimedBy(volunteer, 1), claimedAt });
  const { body } = await get(job.id);
  assert.deepEqual([body.data.claimedByMe, body.data.claimable], [true, false]);
  assert.equal(Date.parse(body.data.claimExpiresAt), claimedAt.getTime() + 24 * HOUR);
  assert.equal((await get(job.id, other.token)).status, 404);
});

test("an expired claim is open to everyone again", async () => {
  const job = await addJob(claimedBy(other, 25));
  const { status, body } = await get(job.id);
  assert.equal(status, 200);
  assert.deepEqual([body.data.claimable, body.data.claimedByMe], [true, false]);
});

test("hidden jobs are indistinguishable from missing ones", async () => {
  const missing = await get("507f1f77bcf86cd799439011");
  assert.equal(missing.status, 404);
  assert.equal(missing.body.error.code, "NOT_FOUND");
  for (const overrides of [
    { kind: "PICKUP" },
    { status: "DONE", volunteerId: other.id },
    { status: "ASSIGNED" },
    { status: "CANCELLED" },
  ]) {
    const hidden = await get((await addJob(overrides)).id);
    assert.deepEqual([hidden.status, hidden.body], [404, missing.body], JSON.stringify(overrides));
  }
});

test("claimed lists only the caller's active claims, latest first", async () => {
  const older = await addJob(claimedBy(volunteer, 5));
  const newer = await addJob(claimedBy(volunteer, 1));
  await addJob(claimedBy(volunteer, 25));
  await addJob(claimedBy(other, 1));
  await addJob();
  const result = await get("claimed");
  assert.deepEqual(ids(result), [newer.id, older.id]);
  assert.deepEqual(result.body.meta, { page: 1, limit: 20, hasMore: false });
  assert.deepEqual(ids(await get("claimed?status=CLAIMED&page=2&limit=1")), [older.id]);
});

test("completed jobs include completedAt and the after photos", async () => {
  const photo = await Media.create({
    ownerId: volunteer.id, publicId: "after", url: "https://cdn.test/after", mimeType: "image/jpeg",
    sizeBytes: 1, purpose: "AFTER",
  });
  const done = await addJob({
    ...claimedBy(volunteer, 30), status: "DONE", completedAt: hoursAgo(10), afterMediaIds: [photo._id],
  });
  await addJob({ status: "DONE", volunteerId: other.id, completedAt: hoursAgo(1) });

  const { body } = await get("claimed?status=DONE");
  assert.deepEqual(body.data.map((job) => job.id), [done.id]);
  const [job] = body.data;
  assert.equal(job.completedAt, done.completedAt.toISOString());
  assert.deepEqual(job.afterPhotos, [{ url: "https://cdn.test/after" }]);
  assert.deepEqual([job.claimedByMe, job.claimable, job.claimExpiresAt], [true, false, null]);
  assert.deepEqual((await get(done.id)).body.data, job);
});

test("validates input and requires a signed-in citizen", async () => {
  const job = await addJob();
  for (const path of ["not-an-id", "claimed?status=OPEN", "claimed?limit=51", "claimed?page=0"]) {
    assert.equal((await get(path)).status, 400, path);
  }
  const admin = await createAccount({ role: "ADMIN" });
  for (const path of ["claimed", job.id]) {
    assert.equal((await get(path, null)).status, 401);
    assert.equal((await get(path, admin.token)).status, 403);
  }
});
