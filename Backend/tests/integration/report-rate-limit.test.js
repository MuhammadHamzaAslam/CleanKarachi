const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { startTestApi } = require("../support/test-api");
const { createAccount } = require("../support/reports");

let api;

before(async () => {
  api = await startTestApi();
});
after(() => api?.stop());

test("uploads are limited per user, not per IP", async () => {
  const [first, second] = [await createAccount(), await createAccount()];
  const submit = (token) => api.request("POST", "/api/v1/requests", { token, body: {} });

  for (let attempt = 0; attempt < 20; attempt += 1) {
    assert.equal((await submit(first.token)).status, 400);
  }
  const limited = await submit(first.token);
  assert.equal(limited.status, 429);
  assert.equal(limited.body.error.code, "RATE_LIMITED");
  assert.equal((await submit(second.token)).status, 400);
});
