const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { startTestApi } = require("../support/test-api");

let api;

before(async () => {
  api = await startTestApi();
});

after(() => api?.stop());

test("refresh is limited per address, apart from login", async () => {
  const attempt = (path, body) => api.request("POST", `/api/v1/auth/${path}`, { body });
  for (let count = 0; count < 100; count += 1) {
    assert.equal((await attempt("refresh", { refreshToken: "guess" })).status, 401);
  }
  const blocked = await attempt("refresh", { refreshToken: "guess" });
  assert.deepEqual([blocked.status, blocked.body.error.code], [429, "RATE_LIMITED"]);
  assert.equal((await attempt("login", { email: "ali@example.com", password: "wrong" })).status, 401);
});
