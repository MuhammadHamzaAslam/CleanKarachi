const assert = require("node:assert/strict");
const { after, before, beforeEach, test } = require("node:test");
const { Types } = require("mongoose");
const { startTestDatabase } = require("../support/test-database");

let database;
let Job;
let History;
let transitionJob;
let withTransaction;

before(async () => {
  database = await startTestDatabase();
  ({ Job } = require("../../src/modules/jobs/job.model"));
  ({ History } = require("../../src/modules/history/history.model"));
  ({ transitionJob } = require("../../src/modules/jobs/job-transition.service"));
  ({ withTransaction } = require("../../src/database/transaction"));
});

after(() => database?.stop());

const actorId = new Types.ObjectId();
let job;

beforeEach(async () => {
  await Promise.all([Job.deleteMany({}), History.deleteMany({})]);
  job = await Job.create({
    requestIds: [],
    kind: "GARBAGE_REPORT",
    category: "HOUSEHOLD",
    location: { type: "Point", coordinates: [67.11, 24.93] },
  });
});

const run = (options) =>
  withTransaction((session) => transitionJob({ jobId: job._id, from: "OPEN", to: "CLAIMED", actorId, ...options }, session));
const assertUntouched = async () => {
  const stored = await Job.findById(job._id).lean();
  assert.deepEqual([stored.status, stored.version], ["OPEN", 0]);
  assert.equal(await History.countDocuments(), 0);
};
const conflict = { statusCode: 409, code: "INVALID_TRANSITION" };

test("changes status, raises version and records history", async () => {
  const claimedAt = new Date();
  const updated = await run({ set: { volunteerId: actorId, claimedAt }, note: "test" });
  assert.deepEqual([updated.status, updated.version, String(updated.volunteerId)], ["CLAIMED", 1, String(actorId)]);

  const [entry] = await History.find().lean();
  assert.deepEqual(
    [entry.entityType, String(entry.entityId), entry.from, entry.to, String(entry.actorId), entry.note],
    ["JOB", String(job._id), "OPEN", "CLAIMED", String(actorId), "test"],
  );
  assert.ok(entry.createdAt);
});

test("rejects transitions outside the plan, stale states and failed guards", async () => {
  await assert.rejects(() => run({ to: "DONE" }), conflict);
  await assert.rejects(() => run({ from: "CLAIMED", to: "OPEN" }), conflict);
  await assert.rejects(() => run({ guard: { volunteerId: actorId } }), conflict);
  await assertUntouched();
});

test("a guard cannot widen the filter to another job or status", async () => {
  await assert.rejects(() => run({ from: "CLAIMED", to: "OPEN", guard: { status: "OPEN" } }), conflict);
  await assertUntouched();
});

test("a history failure rolls the status back", async (t) => {
  t.mock.method(History, "insertMany", async () => {
    throw new Error("history down");
  });
  await assert.rejects(() => run(), /history down/);
  await assertUntouched();
});

test("refuses to run outside a transaction", async () => {
  await assert.rejects(() => transitionJob({ jobId: job._id, from: "OPEN", to: "CLAIMED", actorId }), /transaction/);
  await assertUntouched();
});
