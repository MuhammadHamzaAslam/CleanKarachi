const assert = require("node:assert/strict");
const { after, before, beforeEach, test } = require("node:test");
const { createJob, hoursAgo } = require("../support/jobs");
const { ORIGIN, createPlace } = require("../support/places");
const { createAccount, mockStorage, postReport, reportFields } = require("../support/reports");
const { startTestApi } = require("../support/test-api");

const METERS_PER_DEGREE = 111_195;
let api;
let Job;
let Place;

before(async () => {
  api = await startTestApi();
  ({ Job } = require("../../src/modules/jobs/job.model"));
  ({ Place } = require("../../src/modules/places/place.model"));
});

after(() => api?.stop());
beforeEach(() => Promise.all([Job.deleteMany({}), Place.deleteMany({})]));

const map = (params = {}, options) =>
  api.request("GET", `/api/v1/map/public?${new URLSearchParams({ ...ORIGIN, ...params })}`, options);
const points = async (params) => (await map(params)).body.data.points;
const jobAt = (meters, overrides) =>
  createJob({
    location: { type: "Point", coordinates: [ORIGIN.lng, ORIGIN.lat + meters / METERS_PER_DEGREE] },
    ...overrides,
  });

test("a guest gets exactly the CG-14 shape", async () => {
  const job = await jobAt(0);
  const water = await createPlace(0, { name: "Demo Water Point", address: "Block 13", isDemo: true });
  const { status, body } = await map();
  assert.equal(status, 200);
  assert.deepEqual(body, {
    success: true,
    data: {
      points: [
        { id: job.id, kind: "JOB", location: ORIGIN, status: "OPEN", category: "HOUSEHOLD" },
        { id: water.id, kind: "WATER", location: ORIGIN, name: "Demo Water Point", isDemo: true },
      ],
    },
  });
});

test("nothing about the reporter, the volunteer or the report text is public", async () => {
  mockStorage();
  const reporter = await createAccount({ name: "Secret Reporter" });
  const volunteer = await createAccount({ name: "Secret Volunteer" });
  const fields = reportFields({ description: "secret words", address: "secret address" });
  const { data } = (await postReport(api, reporter.token, fields)).body;
  await api.request("POST", `/api/v1/jobs/${data.jobId}/claim`, { token: volunteer.token });

  for (const options of [undefined, { token: volunteer.token }]) {
    const { body } = await map({}, options);
    assert.deepEqual(body.data.points, [
      { id: data.jobId, kind: "JOB", location: ORIGIN, status: "CLAIMED", category: "HOUSEHOLD" },
    ]);
    const text = JSON.stringify(body).toLowerCase();
    for (const value of ["secret", "http", reporter.id, volunteer.id, data.requestId, reporter.email]) {
      assert.equal(text.includes(value), false, value);
    }
  }
});

test("shows open and claimed garbage; an expired claim is open again", async () => {
  const volunteerId = "507f1f77bcf86cd799439011";
  await jobAt(10, { category: "HAZARDOUS" });
  await jobAt(20, { status: "CLAIMED", volunteerId, claimedAt: hoursAgo(1) });
  await jobAt(30, { status: "CLAIMED", volunteerId, claimedAt: hoursAgo(25) });
  assert.deepEqual((await points()).map(({ status }) => status), ["OPEN", "CLAIMED", "OPEN"]);
});

test("pickups, finished jobs, other places and inactive places stay hidden", async () => {
  await jobAt(0, { kind: "PICKUP" });
  for (const status of ["DONE", "VERIFIED", "CANCELLED"]) await jobAt(0, { status });
  await createPlace(0, { type: "DUSTBIN" });
  await createPlace(0, { type: "GARBAGE_POINT" });
  await createPlace(0, { isActive: false });
  const { status, body } = await map();
  assert.deepEqual([status, body.data], [200, { points: [] }]);
});

test("the radius applies to both layers, with 2 km as default", async () => {
  for (const meters of [990, 1010, 1990, 2010]) {
    await jobAt(meters);
    await createPlace(meters, { type: "SHADE" });
  }
  assert.equal((await points({ radiusM: "1000" })).length, 2);
  assert.equal((await points()).length, 6);
  assert.equal((await points({ radiusM: "10000" })).length, 8);
});

test("each layer holds the nearest 100 points, whatever the client asks", async () => {
  const job = (index) => ({
    location: { type: "Point", coordinates: [ORIGIN.lng, ORIGIN.lat + index / METERS_PER_DEGREE] },
    kind: "GARBAGE_REPORT",
    category: "OTHER",
  });
  const farthestFirst = Array.from({ length: 105 }, (_item, index) => 104 - index);
  await Job.insertMany(farthestFirst.map(job));
  await Place.insertMany(farthestFirst.map((index) => ({ ...job(index), name: `W${index}`, type: "WATER" })));
  const found = await points({ limit: "1000" });
  assert.deepEqual(
    found.filter(({ kind }) => kind === "WATER").map(({ name }) => name),
    Array.from({ length: 100 }, (_item, index) => `W${index}`),
  );
  assert.equal(found.filter(({ kind }) => kind === "JOB").length, 100);
});

test("a valid position and radius are required", async () => {
  for (const params of [{ lat: "91" }, { lng: "181" }, { lat: "" }, { radiusM: "0" }, { radiusM: "10001" }, { radiusM: "x" }]) {
    const { status, body } = await map(params);
    assert.deepEqual([status, body.error.code], [400, "VALIDATION_ERROR"], JSON.stringify(params));
  }
  assert.equal((await api.request("GET", "/api/v1/map/public")).status, 400);
});
