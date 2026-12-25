const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { createAccount, mockStorage, postReport, reportFields } = require("../support/reports");
const { startTestApi } = require("../support/test-api");

const BOTTLE = { name: "Bottle", material: "PLASTIC", recyclable: true, tip: "Dho kar alag rakhein" };
let api;
let Request;

before(async () => {
  api = await startTestApi();
  mockStorage();
  ({ Request } = require("../../src/modules/requests/request.model"));
});

after(() => api?.stop());

const post = (token, recyclables) =>
  postReport(api, token, reportFields({ recyclables: typeof recyclables === "string" ? recyclables : JSON.stringify(recyclables) }));

test("a suggestion sent with the report is shown to the reporter", async () => {
  const { token } = await createAccount();
  const created = await post(token, [{ ...BOTTLE, status: "RESOLVED", confidence: 1 }]);
  assert.equal(created.status, 201);
  const { body } = await api.request("GET", `/api/v1/requests/${created.body.data.requestId}`, { token });
  assert.deepEqual(body.data.recyclables, [BOTTLE]);
});

test("it changes neither the status nor the category, and volunteers do not see it", async () => {
  const { token } = await createAccount();
  const { body } = await post(token, [BOTTLE]);
  const report = await Request.findById(body.data.requestId).lean();
  assert.deepEqual([report.status, report.category], ["SUBMITTED", "HOUSEHOLD"]);
  const job = await api.request("GET", `/api/v1/jobs/${body.data.jobId}`, { token });
  assert.equal("recyclables" in job.body.data, false);
});

test("reports without it, with an empty list and with 20 full items are accepted", async () => {
  const { token } = await createAccount();
  const plain = await postReport(api, token);
  assert.equal(plain.status, 201);
  const detail = await api.request("GET", `/api/v1/requests/${plain.body.data.requestId}`, { token });
  assert.deepEqual(detail.body.data.recyclables, []);
  assert.equal((await post(token, [])).status, 201);
  const longest = { ...BOTTLE, name: "ں".repeat(60), tip: "ں".repeat(200) };
  assert.equal((await post(token, Array(20).fill(longest))).status, 201);
});

test("an invalid suggestion is refused before anything is stored", async () => {
  const { token, id } = await createAccount();
  for (const value of [
    "",
    "not json",
    "null",
    { items: [BOTTLE] },
    Array(21).fill(BOTTLE),
    [{ ...BOTTLE, material: "GOLD" }],
    [{ ...BOTTLE, recyclable: "true" }],
    [{ ...BOTTLE, name: { $gt: "" } }],
    [{ name: "Bottle" }],
  ]) {
    const { status, body } = await post(token, value);
    assert.deepEqual([status, body.error.code, body.error.details[0].path[0]], [400, "VALIDATION_ERROR", "recyclables"]);
  }
  assert.equal(await Request.countDocuments({ citizenId: id }), 0);
});
