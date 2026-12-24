const assert = require("node:assert/strict");
const { after, before, beforeEach, mock, test } = require("node:test");
const { startTestApi } = require("../support/test-api");
const { createAccount, mockStorage, postReport, reportFields } = require("../support/reports");

const HOUR = 60 * 60 * 1000;
const ORIGIN = { lat: 24.93, lng: 67.11 };
const METERS_PER_DEGREE = 111_195;
let api;
let Job;
let viewer;
let reporter;

before(async () => {
  api = await startTestApi();
  ({ Job } = require("../../src/modules/jobs/job.model"));
  mockStorage();
  [viewer, reporter] = [await createAccount(), await createAccount({ name: "Secret Reporter" })];
});

after(async () => {
  mock.restoreAll();
  await api?.stop();
});

beforeEach(() => Job.deleteMany({}));

const nearby = (params = {}, token = viewer.token) =>
  api.request("GET", `/api/v1/jobs/nearby?${new URLSearchParams({ ...ORIGIN, ...params })}`, { token });

const addJob = (meters, overrides = {}) =>
  Job.create({
    requestIds: [],
    kind: "GARBAGE_REPORT",
    category: "HOUSEHOLD",
    location: { type: "Point", coordinates: [ORIGIN.lng, ORIGIN.lat + meters / METERS_PER_DEGREE] },
    ...overrides,
  });
const ids = (result) => result.body.data.map((job) => job.id);

test("returns the exact CG-03 summary without the reporter", async () => {
  const fields = reportFields({ description: "Corner par", address: "Block 13" });
  const { body: created } = await postReport(api, reporter.token, fields, { photos: 2 });
  const { status, body } = await nearby();

  assert.equal(status, 200);
  assert.deepEqual(body.meta, { page: 1, limit: 20, hasMore: false });
  const [{ photos, createdAt, ...job }] = body.data;
  assert.equal(photos.length, 2);
  assert.ok(Date.parse(createdAt));
  assert.deepEqual(job, {
    id: created.data.jobId,
    status: "OPEN",
    kind: "GARBAGE_REPORT",
    category: "HOUSEHOLD",
    priority: "MEDIUM",
    description: "Corner par",
    address: "Block 13",
    location: { lng: 67.11, lat: 24.93 },
    distanceM: 0,
    claimable: true,
    claimedByMe: false,
    claimExpiresAt: null,
  });
  const text = JSON.stringify(body);
  for (const secret of [reporter.id, reporter.email, "Secret Reporter", created.data.requestId]) {
    assert.equal(text.includes(secret), false);
  }
});

test("sorts by distance and applies the default 2 km and maximum 10 km radius", async () => {
  const [far, near, middle] = [await addJob(9900), await addJob(300), await addJob(1900)];
  await addJob(10_200);
  assert.deepEqual(ids(await nearby()), [near.id, middle.id]);
  const wide = await nearby({ radiusM: 10_000 });
  assert.deepEqual(ids(wide), [near.id, middle.id, far.id]);
  assert.ok(Math.abs(wide.body.data[0].distanceM - 300) <= 2);
});

test("lists only jobs a volunteer may see", async () => {
  const claimed = (hours) => ({ status: "CLAIMED", volunteerId: viewer.id, claimedAt: new Date(Date.now() - hours * HOUR) });
  const open = await addJob(100);
  const hazardous = await addJob(200, { category: "HAZARDOUS" });
  const expired = await addJob(300, claimed(25));
  await addJob(10, claimed(23));
  await addJob(20, { kind: "PICKUP" });
  for (const status of ["DONE", "ASSIGNED", "ACCEPTED", "IN_PROGRESS", "VERIFIED", "CANCELLED"]) {
    await addJob(30, { status });
  }

  const result = await nearby();
  assert.deepEqual(ids(result), [open.id, hazardous.id, expired.id]);
  assert.deepEqual(result.body.data.map((job) => job.claimable), [true, false, true]);
  assert.equal(result.body.data[2].claimedByMe, false);
});

test("pages are stable when distances are equal", async () => {
  for (let index = 0; index < 5; index += 1) await addJob(100);
  const pages = [];
  for (const page of [1, 2, 3]) pages.push(await nearby({ page, limit: 2 }));
  assert.deepEqual(pages.map((page) => page.body.meta.hasMore), [true, true, false]);
  assert.equal(new Set(pages.flatMap(ids)).size, 5);
});

test("location, radius and pagination are validated and bounded", async () => {
  for (const params of [
    { lat: "" }, { lat: "91" }, { lng: "-181" }, { lat: "abc" }, { lat: "NaN" }, { lng: "Infinity" },
    { radiusM: "10001" }, { radiusM: "0" }, { radiusM: "-5" },
    { limit: "51" }, { limit: "0" }, { page: "101" },
  ]) {
    const { status, body } = await nearby(params);
    assert.equal(status, 400, JSON.stringify(params));
    assert.equal(body.error.code, "VALIDATION_ERROR");
  }
  assert.equal((await api.request("GET", "/api/v1/jobs/nearby", { token: viewer.token })).status, 400);
});

test("requires a signed-in citizen", async () => {
  assert.equal((await nearby({}, null)).status, 401);
  const admin = await createAccount({ role: "ADMIN" });
  assert.equal((await nearby({}, admin.token)).status, 403);
});
