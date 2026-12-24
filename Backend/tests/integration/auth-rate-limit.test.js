const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { startTestApi } = require("../support/test-api");

const LIMIT = 10;
const credentials = { email: "ali@example.com", password: "correct-horse" };
let api;
let account;

before(async () => {
  api = await startTestApi();
  account = await api.request("POST", "/api/v1/auth/register", { body: { name: "Ali", ...credentials } });
});

after(() => api?.stop());

const assertRateLimited = (result) => {
  assert.equal(result.status, 429);
  assert.equal(result.body.success, false);
  assert.equal(result.body.error.code, "RATE_LIMITED");
  assert.ok(result.headers.get("retry-after"));
};

test("login is blocked after the limit, even with the correct password", async () => {
  for (let attempt = 0; attempt < LIMIT; attempt += 1) {
    const result = await api.request("POST", "/api/v1/auth/login", {
      body: { ...credentials, password: "wrong-password" },
    });
    assert.equal(result.status, 401);
  }
  assertRateLimited(await api.request("POST", "/api/v1/auth/login", { body: credentials }));
});

test("register has its own limit, and invalid attempts count", async () => {
  // One registration was already used in before().
  for (let attempt = 1; attempt < LIMIT; attempt += 1) {
    assert.equal((await api.request("POST", "/api/v1/auth/register", { body: {} })).status, 400);
  }
  assertRateLimited(await api.request("POST", "/api/v1/auth/register", { body: {} }));
});

test("an existing session keeps working while login is limited", async () => {
  const { status } = await api.request("GET", "/api/v1/auth/me", { token: account.body.data.accessToken });
  assert.equal(status, 200);
});

test("the global limit uses the same error envelope, and health checks are exempt", async () => {
  let result;
  for (let attempt = 0; attempt < 1001; attempt += 1) {
    result = await api.request("GET", "/api/v1/unknown");
    if (result.status === 429) {
      break;
    }
  }
  assertRateLimited(result);
  assert.equal((await api.request("GET", "/health")).status, 200);
  assert.equal((await api.request("GET", "/ready")).status, 200);
});
