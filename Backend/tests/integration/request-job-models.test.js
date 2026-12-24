const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { Types } = require("mongoose");
const { startTestDatabase } = require("../support/test-database");

let database;
let Job;
let Request;

before(async () => {
  database = await startTestDatabase();
  ({ Job } = require("../../src/modules/jobs/job.model"));
  ({ Request } = require("../../src/modules/requests/request.model"));
});

after(() => database?.stop());

const build = (citizenId, extra = {}) => ({
  citizenId,
  type: "GARBAGE_REPORT",
  category: "HOUSEHOLD",
  description: "Kachra",
  location: { type: "Point", coordinates: [67.11, 24.93] },
  ...extra,
});
const keys = async (Model) => (await Model.collection.indexes()).map((index) => JSON.stringify(index.key)).sort();

test("exactly the approved indexes exist", async () => {
  assert.deepEqual(await keys(Request), [
    '{"_id":1}',
    '{"citizenId":1,"clientRequestId":1}',
    '{"citizenId":1,"createdAt":-1}',
    '{"location":"2dsphere"}',
  ]);
  assert.deepEqual(await keys(Job), [
    '{"_id":1}',
    '{"location":"2dsphere"}',
    '{"status":1,"createdAt":-1}',
    '{"teamId":1,"status":1}',
    '{"volunteerId":1,"status":1}',
  ]);
});

test("clientRequestId is unique per citizen, and optional", async () => {
  const [ali, sana] = [new Types.ObjectId(), new Types.ObjectId()];
  await Request.create(build(ali, { clientRequestId: "same" }));
  await assert.rejects(() => Request.create(build(ali, { clientRequestId: "same" })), { code: 11000 });
  await Request.create(build(sana, { clientRequestId: "same" }));
  await Request.create(build(ali));
  await Request.create(build(ali));
  assert.equal(await Request.countDocuments(), 4);
});
