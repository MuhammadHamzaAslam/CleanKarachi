const assert = require("node:assert/strict");
const { after, before, mock, test } = require("node:test");
const { startTestApi } = require("../support/test-api");
const { createAccount, mockStorage, postReport, reportFields } = require("../support/reports");

let api;
let Job;
let Media;
let owner;
let stranger;
let reports;

before(async () => {
  api = await startTestApi();
  ({ Job } = require("../../src/modules/jobs/job.model"));
  ({ Media } = require("../../src/modules/media/media.model"));
  mockStorage();
  [owner, stranger] = [await createAccount(), await createAccount({ name: "Secret Volunteer" })];
  reports = [];
  for (const description of ["first", "second", "third"]) {
    const { body } = await postReport(api, owner.token, reportFields({ description, address: "Block 13" }), {
      photos: 2,
    });
    reports.push(body.data);
  }
  await postReport(api, stranger.token);
});

after(async () => {
  mock.restoreAll();
  await api?.stop();
});

const mine = (query = "", token = owner.token) => api.request("GET", `/api/v1/requests/mine${query}`, { token });
const detail = (id, token = owner.token) => api.request("GET", `/api/v1/requests/${id}`, { token });

test("lists only the caller's requests, newest first", async () => {
  const { status, body } = await mine();
  assert.equal(status, 200);
  assert.deepEqual(body.meta, { page: 1, limit: 20, hasMore: false });
  assert.deepEqual(body.data.map((item) => item.id), reports.map((report) => report.requestId).reverse());

  const [item] = body.data;
  assert.deepEqual(Object.keys(item).sort(), [
    "address", "category", "createdAt", "id", "job", "photos", "status", "type",
  ]);
  assert.deepEqual(item.job, { status: "OPEN" });
  assert.equal(item.photos.length, 1);
  assert.match(item.photos[0].url, /^https:/);
});

test("pages do not overlap and report hasMore", async () => {
  const first = await mine("?page=1&limit=2");
  const second = await mine("?page=2&limit=2");
  assert.deepEqual(first.body.meta, { page: 1, limit: 2, hasMore: true });
  assert.deepEqual(second.body.meta, { page: 2, limit: 2, hasMore: false });
  const ids = [...first.body.data, ...second.body.data].map((item) => item.id);
  assert.equal(new Set(ids).size, 3);
});

test("pagination is bounded", async () => {
  for (const query of ["?limit=51", "?limit=0", "?limit=-1", "?page=0", "?page=101", "?page=1.5", "?limit=", "?limit=1&limit=2"]) {
    const { status, body } = await mine(query);
    assert.equal(status, 400, query);
    assert.equal(body.error.code, "VALIDATION_ERROR");
  }
});

test("the owner sees the exact CG-06 detail", async () => {
  const { status, body } = await detail(reports[0].requestId);
  assert.equal(status, 200);
  const { id, createdAt, photos, ...rest } = body.data;
  assert.equal(id, reports[0].requestId);
  assert.ok(Date.parse(createdAt));
  assert.equal(photos.length, 2);
  assert.deepEqual(rest, {
    type: "GARBAGE_REPORT",
    category: "HOUSEHOLD",
    description: "first",
    address: "Block 13",
    location: { lng: 67.11, lat: 24.93 },
    status: "SUBMITTED",
    recyclables: [],
    rejectionReason: null,
    job: { id: reports[0].jobId, status: "OPEN", claimedAt: null, completedAt: null, afterPhotos: [] },
  });
});

test("shows proof of completion without revealing the volunteer", async () => {
  const [photo] = await Media.create([
    {
      ownerId: stranger.id, publicId: "after", url: "https://cdn.test/after", mimeType: "image/jpeg",
      sizeBytes: 1, purpose: "AFTER", attachedTo: reports[1].jobId,
    },
  ]);
  const now = new Date();
  await Job.updateOne(
    { _id: reports[1].jobId },
    { status: "DONE", volunteerId: stranger.id, claimedAt: now, completedAt: now, afterMediaIds: [photo._id] },
  );

  const { body } = await detail(reports[1].requestId);
  assert.equal(body.data.job.status, "DONE");
  assert.deepEqual(body.data.job.afterPhotos, [{ url: "https://cdn.test/after" }]);
  const text = JSON.stringify(body);
  for (const secret of [stranger.id, stranger.email, "Secret Volunteer", owner.id]) {
    assert.equal(text.includes(secret), false);
  }
});

test("a foreign request is indistinguishable from a missing one", async () => {
  const foreign = await detail(reports[0].requestId, stranger.token);
  const missing = await detail("507f1f77bcf86cd799439011", stranger.token);
  assert.equal(foreign.status, 404);
  assert.equal(foreign.body.error.code, "NOT_FOUND");
  assert.deepEqual(foreign.body, missing.body);
});

test("requires a signed-in citizen and a valid id", async () => {
  assert.equal((await mine("", null)).status, 401);
  assert.equal((await detail(reports[0].requestId, null)).status, 401);
  const admin = await createAccount({ role: "ADMIN" });
  assert.equal((await mine("", admin.token)).status, 403);
  assert.equal((await detail(reports[0].requestId, admin.token)).status, 403);
  assert.equal((await detail("not-an-id")).status, 400);
});
