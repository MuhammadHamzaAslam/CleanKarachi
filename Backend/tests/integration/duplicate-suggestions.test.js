const assert = require("node:assert/strict");
const { after, afterEach, before, beforeEach, mock, test } = require("node:test");
const { createJob, hoursAgo } = require("../support/jobs");
const { createAccount, mockStorage, postReport, reportFields } = require("../support/reports");
const { startTestApi } = require("../support/test-api");

const METERS_PER_DEGREE = 111_195;
const HERE = { lat: "24.93", lng: "67.11", category: "HOUSEHOLD" };
let api;
let Request;
let Job;
let reporter;
let viewer;

before(async () => {
  api = await startTestApi();
  ({ Request } = require("../../src/modules/requests/request.model"));
  ({ Job } = require("../../src/modules/jobs/job.model"));
  reporter = await createAccount({ name: "Secret Reporter" });
  viewer = await createAccount();
});

after(() => api?.stop());
beforeEach(() => Promise.all([Request.deleteMany({}), Job.deleteMany({})]));
afterEach(() => mock.restoreAll());

// Creates a report the given number of meters north of HERE.
const createReport = async (meters, { hours = 1, job = {}, ...overrides } = {}) => {
  const location = { type: "Point", coordinates: [67.11, 24.93 + meters / METERS_PER_DEGREE] };
  const { _id: jobId } = await createJob({ location, ...job });
  await Request.collection.insertOne({
    citizenId: reporter.id,
    type: "GARBAGE_REPORT",
    category: "HOUSEHOLD",
    description: "private words",
    address: "private address",
    location,
    mediaIds: [],
    status: "SUBMITTED",
    jobId,
    createdAt: hoursAgo(hours),
    ...overrides,
  });
  return String(jobId);
};

const suggest = (params = {}, token = viewer.token) =>
  api.request("GET", `/api/v1/requests/duplicates?${new URLSearchParams({ ...HERE, ...params })}`, { token });
const suggestedJobs = async (params) => (await suggest(params)).body.data.map((item) => item.jobId);

test("a nearby report is suggested with exactly the public fields", async () => {
  mockStorage();
  const created = await postReport(api, reporter.token, reportFields({ address: "private address" }));
  const { status, body } = await suggest();
  assert.equal(status, 200);
  assert.deepEqual(Object.keys(body), ["success", "data"]);
  const [item] = body.data;
  assert.match(item.photoUrl, /^https:/);
  assert.ok(Date.parse(item.createdAt));
  assert.deepEqual(item, {
    jobId: created.body.data.jobId,
    category: "HOUSEHOLD",
    distanceM: 0,
    createdAt: item.createdAt,
    status: "OPEN",
    photoUrl: item.photoUrl,
  });
});

test("no private detail appears, and a report without a photo has no photoUrl", async () => {
  await createReport(10);
  const { body } = await suggest();
  assert.equal("photoUrl" in body.data[0], false);
  const text = JSON.stringify(body);
  for (const secret of ["private", "Secret", reporter.id, reporter.email]) assert.equal(text.includes(secret), false);
});

test("only reports within 100 meters count, nearest first", async () => {
  const far = await createReport(99);
  const near = await createReport(20);
  await createReport(101);
  assert.deepEqual(await suggestedJobs(), [near, far]);
});

test("only the last 72 hours count", async () => {
  const recent = await createReport(10, { hours: 71.9 });
  await createReport(10, { hours: 72.1 });
  assert.deepEqual(await suggestedJobs(), [recent]);
});

test("only unresolved garbage reports of the same category count", async () => {
  const submitted = await createReport(10);
  const approved = await createReport(20, { status: "APPROVED" });
  await createReport(1, { status: "RESOLVED" });
  await createReport(1, { status: "REJECTED" });
  await createReport(1, { category: "ORGANIC" });
  await createReport(1, { type: "PICKUP" });
  assert.deepEqual(await suggestedJobs(), [submitted, approved]);
});

test("at most 5 are suggested", async () => {
  const jobs = [];
  for (let meters = 10; meters <= 70; meters += 10) jobs.push(await createReport(meters));
  assert.deepEqual(await suggestedJobs({ limit: "50", radiusM: "10000" }), jobs.slice(0, 5));
});

test("the job's present status is shown, and an expired claim counts as open", async () => {
  await createReport(10, { job: { status: "CLAIMED", volunteerId: reporter.id, claimedAt: hoursAgo(1) } });
  await createReport(20, { hours: 40, job: { status: "CLAIMED", volunteerId: reporter.id, claimedAt: hoursAgo(25) } });
  assert.deepEqual((await suggest()).body.data.map((item) => item.status), ["CLAIMED", "OPEN"]);
});

test("asking changes nothing, and similar reports are still accepted", async () => {
  mockStorage();
  await createReport(0);
  const read = () => Promise.all([Request.find().sort("_id").lean(), Job.find().sort("_id").lean()]);
  const stored = await read();
  await suggest();
  assert.deepEqual(await read(), stored);
  assert.equal((await postReport(api, viewer.token)).status, 201);
  assert.equal((await suggest()).body.data.length, 2);
});

test("nothing nearby is an empty list, and bad input is 400", async () => {
  assert.deepEqual((await suggest()).body, { success: true, data: [] });
  for (const params of [{ lat: "91" }, { lng: "" }, { lat: "abc" }, { category: "PLASTIC" }, { category: "" }]) {
    const { status, body } = await suggest(params);
    assert.deepEqual([status, body.error.code], [400, "VALIDATION_ERROR"], JSON.stringify(params));
  }
  assert.equal((await api.request("GET", "/api/v1/requests/duplicates", { token: viewer.token })).status, 400);
});

test("only citizens may ask, and a database failure is an error", async () => {
  assert.equal((await suggest({}, null)).status, 401);
  const { token } = await createAccount({ role: "SUPERVISOR" });
  assert.equal((await suggest({}, token)).status, 403);
  mock.method(Request, "aggregate", async () => {
    throw new Error("secret database detail");
  });
  const { status, body } = await suggest();
  assert.deepEqual([status, body.error.code], [500, "INTERNAL_ERROR"]);
  assert.equal(JSON.stringify(body).includes("secret"), false);
});
