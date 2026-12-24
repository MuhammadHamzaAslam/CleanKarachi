const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { startTestApi } = require("../support/test-api");

let api;

before(async () => {
  process.env.TRUST_PROXY_HOPS = "1";
  api = await startTestApi();
});
after(() => api?.stop());

const login = (forwardedFor) =>
  api.request("POST", "/api/v1/auth/login", { body: {}, headers: { "x-forwarded-for": forwardedFor } });

test("behind one proxy, visitors have separate limits that they cannot fake", async () => {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    // The proxy appends the real address; everything before it comes from the client.
    assert.equal((await login(`10.0.0.${attempt}, 203.0.113.7`)).status, 400);
  }
  assert.equal((await login("10.0.0.99, 203.0.113.7")).status, 429);
  assert.equal((await login("203.0.113.8")).status, 400);
});
