const assert = require("node:assert/strict");
const test = require("node:test");
const { Types } = require("mongoose");
const { Job } = require("../../src/modules/jobs/job.model");
const { Request } = require("../../src/modules/requests/request.model");

const id = () => new Types.ObjectId();
const location = { type: "Point", coordinates: [67.11, 24.93] };
const request = { citizenId: id(), type: "GARBAGE_REPORT", category: "HOUSEHOLD", description: "Kachra", location };
const job = { requestIds: [id()], category: "HOUSEHOLD", kind: "GARBAGE_REPORT", location };

const invalid = (Model, base) => (overrides) =>
  Object.keys(new Model({ ...base, ...overrides }).validateSync()?.errors ?? {});
const invalidRequest = invalid(Request, request);
const invalidJob = invalid(Job, job);

test("request defaults to SUBMITTED and job to OPEN with no assignee", () => {
  assert.deepEqual(invalidRequest({}), []);
  assert.deepEqual(invalidJob({}), []);
  assert.equal(new Request(request).status, "SUBMITTED");
  const created = new Job(job);
  assert.deepEqual([created.status, created.assigneeType, created.version], ["OPEN", null, 0]);
});

test("request enforces description, media and enum limits", () => {
  assert.deepEqual(invalidRequest({ description: "x".repeat(501) }), ["description"]);
  assert.deepEqual(invalidRequest({ mediaIds: [id(), id(), id(), id()] }), ["mediaIds"]);
  assert.deepEqual(invalidRequest({ status: "CLAIMED" }), ["status"]);
  assert.deepEqual(invalidRequest({ category: "PLASTIC" }), ["category"]);
  assert.deepEqual(invalidRequest({ type: "OTHER" }), ["type"]);
});

test("a rejected request needs a reason", () => {
  assert.deepEqual(invalidRequest({ status: "REJECTED" }), ["rejectionReason"]);
  assert.deepEqual(invalidRequest({ status: "REJECTED", rejectionReason: "Duplicate" }), []);
});

test("job enforces locked enums", () => {
  assert.deepEqual(invalidJob({ status: "RESOLVED" }), ["status"]);
  assert.deepEqual(invalidJob({ priority: "URGENT" }), ["priority"]);
  assert.deepEqual(invalidJob({ assigneeType: "CITIZEN" }), ["assigneeType"]);
});

test("coordinates must be a valid [lng, lat] pair", () => {
  for (const coordinates of [[], [67], [67, 24, 1], [181, 24], [24, 91]]) {
    const paths = invalidJob({ location: { type: "Point", coordinates } });
    assert.ok(paths.includes("location.coordinates"), JSON.stringify(coordinates));
  }
});
