const assert = require("node:assert/strict");
const { after, afterEach, before, beforeEach, mock, test } = require("node:test");
const mongoose = require("mongoose");
const { startTestApi } = require("../support/test-api");
const { createAccount, mockStorage, postReport, reportFields } = require("../support/reports");

let api;
let Request;
let Job;
let Media;
let citizen;
let storage;
let stored;

before(async () => {
  api = await startTestApi();
  ({ Request } = require("../../src/modules/requests/request.model"));
  ({ Job } = require("../../src/modules/jobs/job.model"));
  ({ Media } = require("../../src/modules/media/media.model"));
});

after(() => api?.stop());

beforeEach(async () => {
  await Promise.all([Request, Job, Media].map((model) => model.deleteMany({})));
  citizen = await createAccount();
  ({ storage, stored } = mockStorage());
});

afterEach(() => mock.restoreAll());

const state = async () => {
  const [requests, jobs, media] = await Promise.all([Request, Job, Media].map((model) => model.countDocuments()));
  return { requests, jobs, media, files: stored.size };
};
const NOTHING = { requests: 0, jobs: 0, media: 0, files: 0 };

const assertInternalError = (result) => {
  assert.equal(result.status, 500);
  assert.equal(result.body.error.code, "INTERNAL_ERROR");
  assert.equal(JSON.stringify(result.body).includes("secret"), false);
};
const failOnce = (target, method) => {
  const original = target[method];
  let failed = false;
  mock.method(target, method, function failing(...args) {
    if (failed) return original.apply(this, args);
    failed = true;
    throw new Error("secret database detail");
  });
};

test("a storage outage saves nothing, and the same retry then succeeds", async () => {
  const fields = reportFields();
  mock.method(storage, "uploadImage", async () => {
    throw new Error("secret provider detail");
  });
  assertInternalError(await postReport(api, citizen.token, fields));
  assert.deepEqual(await state(), NOTHING);

  mock.restoreAll();
  ({ storage, stored } = mockStorage());
  assert.equal((await postReport(api, citizen.token, fields)).status, 201);
  assert.deepEqual(await state(), { requests: 1, jobs: 1, media: 1, files: 1 });
});

test("a failure at any database step rolls everything back and removes the photos", async () => {
  for (const [target, method] of [[Job, "create"], [Request, "create"], [Media, "updateMany"]]) {
    const fields = reportFields();
    failOnce(target, method);
    assertInternalError(await postReport(api, citizen.token, fields, { photos: 2 }));
    assert.deepEqual(await state(), NOTHING, method);

    assert.equal((await postReport(api, citizen.token, fields)).status, 201);
    await Promise.all([Request, Job, Media].map((model) => model.deleteMany({})));
    stored.clear();
  }
});

test("parallel submits leave no photos behind for the losers", async () => {
  const fields = reportFields();
  const results = await Promise.all(
    Array.from({ length: 5 }, () => postReport(api, citizen.token, fields, { photos: 2 })),
  );
  assert.deepEqual(results.map((result) => result.status).sort(), [200, 200, 200, 200, 201]);
  assert.deepEqual(await state(), { requests: 1, jobs: 1, media: 2, files: 2 });
  assert.equal(await Media.countDocuments({ attachedTo: null }), 0);
});

test("a commit whose reply was lost is reported as success and keeps its photos", async () => {
  const startSession = mongoose.startSession;
  mock.method(mongoose, "startSession", async function start(...args) {
    const session = await startSession.apply(this, args);
    const run = session.withTransaction.bind(session);
    session.withTransaction = async (work) => {
      await run(work);
      throw new Error("connection lost after commit");
    };
    return session;
  });

  const result = await postReport(api, citizen.token);
  assert.equal(result.status, 201);
  assert.equal(result.body.data.status, "SUBMITTED");
  assert.deepEqual(await state(), { requests: 1, jobs: 1, media: 1, files: 1 });
});

test("photos are kept when the outcome cannot be checked", async () => {
  failOnce(Job, "create");
  const findOne = Request.findOne;
  let calls = 0;
  mock.method(Request, "findOne", function find(...args) {
    calls += 1;
    if (calls === 2) throw new Error("secret database detail");
    return findOne.apply(this, args);
  });
  assertInternalError(await postReport(api, citizen.token));
  assert.deepEqual(await state(), { requests: 0, jobs: 0, media: 1, files: 1 });
  assert.equal(await Media.countDocuments({ attachedTo: null }), 1);
});

test("a photo that cannot be deleted stays recorded as an orphan", async () => {
  failOnce(Job, "create");
  mock.method(storage, "deleteImage", async () => {
    throw new Error("secret provider detail");
  });
  assertInternalError(await postReport(api, citizen.token));
  assert.deepEqual(await state(), { requests: 0, jobs: 0, media: 1, files: 1 });
  assert.equal(await Media.countDocuments({ attachedTo: null }), 1);
});

test("report, list, detail and nearby agree with each other", async () => {
  const volunteer = await createAccount();
  const { body: created } = await postReport(api, citizen.token);
  const get = (path, token) => api.request("GET", `/api/v1${path}`, { token });

  const mine = await get("/requests/mine", citizen.token);
  const detail = await get(`/requests/${created.data.requestId}`, citizen.token);
  const nearby = await get("/jobs/nearby?lat=24.93&lng=67.11", volunteer.token);

  assert.equal(mine.body.data[0].id, created.data.requestId);
  assert.equal(detail.body.data.job.id, created.data.jobId);
  assert.equal(nearby.body.data[0].id, created.data.jobId);
  assert.deepEqual(nearby.body.data[0].photos, detail.body.data.photos);
  assert.equal((await get(`/requests/${created.data.requestId}`, volunteer.token)).status, 404);
});
