const assert = require("node:assert/strict");
const { after, afterEach, before, beforeEach, mock, test } = require("node:test");
const mongoose = require("mongoose");
const { startTestApi } = require("../support/test-api");
const { ageClaim, createJob, jobHistory } = require("../support/jobs");
const { createAccount, mockStorage, postDone, postReport } = require("../support/reports");

let api;
let models;
let storage;
let stored;
let reporter;
let volunteer;
let report;

before(async () => {
  api = await startTestApi();
  models = {
    Job: require("../../src/modules/jobs/job.model").Job,
    User: require("../../src/modules/users/user.model").User,
    Media: require("../../src/modules/media/media.model").Media,
    Request: require("../../src/modules/requests/request.model").Request,
    History: require("../../src/modules/history/history.model").History,
  };
});

after(() => api?.stop());

const claim = (jobId, account) => api.request("POST", `/api/v1/jobs/${jobId}/claim`, { token: account.token });
const done = (account = volunteer, options = {}) => postDone(api, account?.token, report.jobId, options);
const counter = async (account) => (await models.User.findById(account.id).lean()).activeClaims;
const assertError = (result, status, code) =>
  assert.deepEqual([result.status, result.body.error?.code], [status, code]);

beforeEach(async () => {
  await models.Media.deleteMany({});
  ({ storage, stored } = mockStorage());
  [reporter, volunteer] = [await createAccount(), await createAccount()];
  report = (await postReport(api, reporter.token)).body.data;
  assert.equal((await claim(report.jobId, volunteer)).status, 200);
});

afterEach(() => mock.restoreAll());

// The claim, slot, request, photos and history are exactly as before the attempt.
const assertStillClaimed = async () => {
  const job = await models.Job.findById(report.jobId).lean();
  assert.deepEqual([job.status, job.afterMediaIds, job.completedAt], ["CLAIMED", [], undefined]);
  assert.equal((await models.Request.findById(report.requestId)).status, "SUBMITTED");
  assert.equal(await counter(volunteer), 1);
  assert.equal((await jobHistory(report.jobId)).length, 1);
  assert.deepEqual(await jobHistory(report.requestId), []);
};
const assertNoNewPhotos = async () => {
  assert.equal(stored.size, 1);
  assert.equal(await models.Media.countDocuments(), 1);
};

test("completing with after photos finishes the job and resolves the report", async () => {
  const { status, body } = await done(volunteer, { photos: 2 });
  assert.equal(status, 200);
  assert.deepEqual([body.data.status, body.data.claimedByMe, body.data.claimable], ["DONE", true, false]);
  assert.equal(body.data.afterPhotos.length, 2);
  assert.ok(Date.parse(body.data.completedAt));

  assert.equal(await models.Media.countDocuments({ purpose: "AFTER", attachedTo: report.jobId, ownerId: volunteer.id }), 2);
  assert.equal(await counter(volunteer), 0);
  assert.deepEqual((await jobHistory(report.jobId)).map((entry) => entry.step), ["OPEN>CLAIMED", "CLAIMED>DONE"]);
  assert.deepEqual(await jobHistory(report.requestId), [{ step: "SUBMITTED>RESOLVED", actorId: volunteer.id }]);

  const detail = await api.request("GET", `/api/v1/requests/${report.requestId}`, { token: reporter.token });
  assert.equal(detail.body.data.status, "RESOLVED");
  assert.deepEqual(detail.body.data.job.afterPhotos, body.data.afterPhotos);
  assert.equal(JSON.stringify(detail.body).includes(volunteer.id), false);
});

test("all linked requests are resolved, except rejected ones", async () => {
  const build = (extra) =>
    models.Request.create({
      citizenId: reporter.id, type: "GARBAGE_REPORT", category: "HOUSEHOLD", description: "x",
      location: { type: "Point", coordinates: [67.11, 24.93] }, jobId: report.jobId, ...extra,
    });
  const approved = await build({ status: "APPROVED" });
  const rejected = await build({ status: "REJECTED", rejectionReason: "Duplicate" });
  await models.Job.updateOne({ _id: report.jobId }, { requestIds: [report.requestId, approved._id, rejected._id] });

  assert.equal((await done()).status, 200);
  assert.equal((await models.Request.findById(approved.id)).status, "RESOLVED");
  assert.equal((await jobHistory(approved.id))[0].step, "APPROVED>RESOLVED");
  assert.equal((await models.Request.findById(rejected.id)).status, "REJECTED");
  assert.deepEqual(await jobHistory(rejected.id), []);
});

test("completion without a valid after photo is refused", async () => {
  assertError(await done(volunteer, { photos: 0 }), 400, "VALIDATION_ERROR");
  assertError(await done(volunteer, { photos: 4 }), 400, "VALIDATION_ERROR");
  const form = new FormData();
  form.append("photos", new Blob(["not an image"], { type: "image/jpeg" }), "x.jpg");
  const fake = await api.request("POST", `/api/v1/jobs/${report.jobId}/done`, { token: volunteer.token, form });
  assertError(fake, 415, "UNSUPPORTED_MEDIA");
  await assertStillClaimed();
  await assertNoNewPhotos();
});

test("only the claim owner can complete, and others upload nothing", async () => {
  assertError(await done(await createAccount()), 409, "INVALID_TRANSITION");
  assertError(await done(reporter), 409, "INVALID_TRANSITION");
  assertError(await done(await createAccount({ role: "ADMIN" })), 403, "FORBIDDEN");
  assertError(await done(null), 401, "UNAUTHENTICATED");
  await assertStillClaimed();
  await assertNoNewPhotos();
});

test("open, missing and expired jobs cannot be completed", async () => {
  const open = await createJob();
  assertError(await postDone(api, volunteer.token, open.id), 409, "INVALID_TRANSITION");
  assertError(await postDone(api, volunteer.token, "507f1f77bcf86cd799439011"), 404, "NOT_FOUND");
  await ageClaim(report.jobId, 25);
  assertError(await done(), 409, "INVALID_TRANSITION");
  await assertStillClaimed();
  await assertNoNewPhotos();
});

test("parallel completions finish once and keep only the winner's photos", async () => {
  const results = await Promise.all([done(), done(), done()]);
  assert.deepEqual(results.map((result) => result.status).sort(), [200, 409, 409]);
  assert.equal(await counter(volunteer), 0);
  assert.equal((await jobHistory(report.jobId)).length, 2);
  assert.equal((await jobHistory(report.requestId)).length, 1);
  assert.equal(stored.size, 2);
  assert.equal(await models.Media.countDocuments({ attachedTo: null }), 0);
  assertError(await done(), 409, "INVALID_TRANSITION");
});

test("a storage failure keeps the claim, and a retry succeeds", async () => {
  mock.method(storage, "uploadImage", async () => {
    throw new Error("secret provider detail");
  });
  const failed = await done();
  assertError(failed, 500, "INTERNAL_ERROR");
  assert.equal(JSON.stringify(failed.body).includes("secret"), false);
  await assertStillClaimed();
  await assertNoNewPhotos();

  mock.restoreAll();
  mockStorage();
  assert.equal((await done()).status, 200);
});

test("a failure at any database step rolls everything back and removes the photos", async () => {
  for (const [model, method] of [
    [models.Job, "findOneAndUpdate"],
    [models.Media, "updateMany"],
    [models.Request, "updateMany"],
    [models.History, "insertMany"],
    [models.User, "updateOne"],
  ]) {
    const broken = mock.method(model, method, () => {
      throw new Error("write failed");
    });
    assertError(await done(), 500, "INTERNAL_ERROR");
    assert.ok(broken.mock.callCount() > 0, method);
    broken.mock.restore();
    await assertStillClaimed();
    await assertNoNewPhotos();
  }
});

test("a completion whose commit reply was lost is reported as success", async () => {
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
  const { status, body } = await done();
  assert.deepEqual([status, body.data?.status, body.data?.afterPhotos.length], [200, "DONE", 1]);
  assert.equal(stored.size, 2);
});
