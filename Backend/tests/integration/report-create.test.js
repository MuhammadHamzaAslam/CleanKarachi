const assert = require("node:assert/strict");
const { after, before, beforeEach, mock, test } = require("node:test");
const { startTestApi } = require("../support/test-api");
const { createAccount, mockStorage, postReport, reportFields } = require("../support/reports");

let api;
let Request;
let Job;
let Media;
let citizen;

before(async () => {
  api = await startTestApi();
  ({ Request } = require("../../src/modules/requests/request.model"));
  ({ Job } = require("../../src/modules/jobs/job.model"));
  ({ Media } = require("../../src/modules/media/media.model"));
  mockStorage();
});

after(async () => {
  mock.restoreAll();
  await api?.stop();
});

beforeEach(async () => {
  await Promise.all([Request, Job, Media].map((model) => model.deleteMany({})));
  citizen = await createAccount();
});

const counts = () => Promise.all([Request, Job, Media].map((model) => model.countDocuments()));

test("one report creates exactly one request, one OPEN job and attached photos", async () => {
  const fields = reportFields({ address: " Block 13, Gulshan " });
  const { status, body } = await postReport(api, citizen.token, fields, { photos: 3 });

  assert.equal(status, 201);
  assert.deepEqual(await counts(), [1, 1, 3]);
  const [request, job] = [await Request.findOne().lean(), await Job.findOne().lean()];
  assert.deepEqual(body, {
    success: true,
    data: { requestId: String(request._id), jobId: String(job._id), status: "SUBMITTED" },
  });

  assert.equal(String(request.citizenId), citizen.id);
  assert.deepEqual(request.location.coordinates, [67.11, 24.93]);
  assert.equal(request.address, "Block 13, Gulshan");
  assert.equal(String(request.jobId), String(job._id));
  assert.deepEqual(job.requestIds.map(String), [String(request._id)]);
  assert.deepEqual([job.status, job.kind, job.category], ["OPEN", "GARBAGE_REPORT", "HOUSEHOLD"]);
  assert.equal(await Media.countDocuments({ attachedTo: request._id, purpose: "REPORT", ownerId: citizen.id }), 3);
});

test("retrying the same clientRequestId returns the first report", async () => {
  const fields = reportFields();
  const first = await postReport(api, citizen.token, fields);
  const retry = await postReport(api, citizen.token, fields);
  assert.deepEqual([first.status, retry.status], [201, 200]);
  assert.deepEqual(retry.body, first.body);
  assert.deepEqual(await counts(), [1, 1, 1]);
});

test("parallel submits with one clientRequestId create one report", async () => {
  const fields = reportFields();
  const results = await Promise.all(Array.from({ length: 4 }, () => postReport(api, citizen.token, fields)));
  assert.deepEqual(results.map((result) => result.status).sort(), [200, 200, 200, 201]);
  assert.equal(new Set(results.map((result) => result.body.data.requestId)).size, 1);
  assert.deepEqual((await counts()).slice(0, 2), [1, 1]);
});

test("two citizens may use the same clientRequestId", async () => {
  const fields = reportFields();
  const other = await createAccount();
  const first = await postReport(api, citizen.token, fields);
  const second = await postReport(api, other.token, fields);
  assert.deepEqual([first.status, second.status], [201, 201]);
  assert.notEqual(first.body.data.requestId, second.body.data.requestId);
});

test("identity and workflow fields in the body are ignored", async () => {
  const other = await createAccount();
  await postReport(
    api,
    citizen.token,
    reportFields({ citizenId: other.id, status: "RESOLVED", priority: "HIGH", role: "ADMIN" }),
  );
  const request = await Request.findOne().lean();
  assert.equal(String(request.citizenId), citizen.id);
  assert.equal(request.status, "SUBMITTED");
  assert.equal((await Job.findOne().lean()).priority, "MEDIUM");
});

test("requires a signed-in citizen", async () => {
  assert.equal((await postReport(api, undefined)).status, 401);
  for (const role of ["TEAM_HEAD", "SUPERVISOR", "ADMIN"]) {
    const staff = await createAccount({ role });
    const result = await postReport(api, staff.token);
    assert.equal(result.status, 403, role);
    assert.equal(result.body.error.code, "FORBIDDEN");
  }
  assert.deepEqual(await counts(), [0, 0, 0]);
});

test("invalid fields return 400 and store nothing", async () => {
  const invalid = {
    type: "PICKUP",
    category: "PLASTIC",
    description: "   ",
    lat: "",
    lng: "181",
    clientRequestId: "not-a-uuid",
    address: "x".repeat(201),
  };
  for (const [field, value] of Object.entries(invalid)) {
    const result = await postReport(api, citizen.token, reportFields({ [field]: value }));
    assert.equal(result.status, 400, field);
    assert.deepEqual(result.body.error.details.map((detail) => detail.path[0]), [field]);
  }
  for (const field of ["lat", "description", "clientRequestId"]) {
    assert.equal((await postReport(api, citizen.token, reportFields({ [field]: undefined }))).status, 400, field);
  }
  assert.equal((await postReport(api, citizen.token, reportFields(), { photos: 0 })).status, 400);
  assert.deepEqual(await counts(), [0, 0, 0]);
});

test("a failed transaction leaves neither a request nor a job", async (t) => {
  t.mock.method(Request, "create", async () => {
    throw new Error("write failed");
  });
  const result = await postReport(api, citizen.token);
  assert.equal(result.status, 500);
  assert.equal(result.body.error.code, "INTERNAL_ERROR");
  assert.deepEqual((await counts()).slice(0, 2), [0, 0]);
});
