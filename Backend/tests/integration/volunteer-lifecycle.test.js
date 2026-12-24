const assert = require("node:assert/strict");
const { after, before, mock, test } = require("node:test");
const { startTestApi } = require("../support/test-api");
const { createAccount, mockStorage, postDone, postReport } = require("../support/reports");

let api;

before(async () => {
  api = await startTestApi();
  mockStorage();
});

after(async () => {
  mock.restoreAll();
  await api?.stop();
});

test("report, claim, release, claim again, done, over HTTP", async () => {
  const [reporter, first, second] = [await createAccount(), await createAccount(), await createAccount()];
  const { requestId, jobId } = (await postReport(api, reporter.token)).body.data;
  const call = (method, path, account) => api.request(method, `/api/v1${path}`, { token: account.token });
  const nearbyIds = async () =>
    (await call("GET", "/jobs/nearby?lat=24.93&lng=67.11", second)).body.data.map((job) => job.id);
  const reporterView = async () => {
    const { data } = (await call("GET", `/requests/${requestId}`, reporter)).body;
    return [data.status, data.job.status];
  };

  assert.deepEqual(await nearbyIds(), [jobId]);
  assert.equal((await call("POST", `/jobs/${jobId}/claim`, first)).status, 200);
  assert.deepEqual(await nearbyIds(), []);
  assert.deepEqual(await reporterView(), ["SUBMITTED", "CLAIMED"]);

  assert.equal((await call("POST", `/jobs/${jobId}/release`, first)).status, 200);
  assert.deepEqual(await nearbyIds(), [jobId]);
  assert.deepEqual(await reporterView(), ["SUBMITTED", "OPEN"]);

  assert.equal((await call("POST", `/jobs/${jobId}/claim`, second)).status, 200);
  assert.equal((await postDone(api, first.token, jobId)).status, 409);
  assert.equal((await postDone(api, second.token, jobId)).status, 200);
  assert.deepEqual(await reporterView(), ["RESOLVED", "DONE"]);

  const finished = await call("GET", "/jobs/claimed?status=DONE", second);
  assert.deepEqual(finished.body.data.map((job) => job.id), [jobId]);
  assert.equal(finished.body.data[0].afterPhotos.length, 1);
  assert.deepEqual((await call("GET", "/jobs/claimed", second)).body.data, []);
});
