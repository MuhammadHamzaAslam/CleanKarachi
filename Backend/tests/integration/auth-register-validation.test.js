const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { startTestApi } = require("../support/test-api");

const PATH = "/api/v1/auth/register";
const PASSWORD = "correct-horse";
// Separate file: each test process has its own rate-limit counters (10 per endpoint).
let api;
let User;

before(async () => {
  api = await startTestApi();
  ({ User } = require("../../src/modules/users/user.model"));
});

after(() => api?.stop());

const register = (body) => api.request("POST", PATH, { body });

test("concurrent registrations create one account", async () => {
  const results = await Promise.all(
    Array.from({ length: 3 }, () => register({ name: "Race", email: "race@example.com", password: PASSWORD })),
  );
  assert.deepEqual(results.map((result) => result.status).sort(), [201, 409, 409]);
  assert.equal(await User.countDocuments({ email: "race@example.com" }), 1);
});

test("invalid bodies return 400 VALIDATION_ERROR", async () => {
  const valid = { name: "Ali", email: "invalid-case@example.com", password: PASSWORD };
  const cases = [
    {},
    { ...valid, name: "A" },
    { ...valid, email: "nope" },
    { ...valid, email: { $gt: "" } },
    { ...valid, password: "short12" },
    { ...valid, password: "é".repeat(37) },
    { ...valid, language: "fr" },
  ];
  for (const body of cases) {
    const result = await register(body);
    assert.equal(result.status, 400, JSON.stringify(body));
    assert.equal(result.body.error.code, "VALIDATION_ERROR");
  }
  assert.equal(await User.countDocuments({ email: valid.email }), 0);
});
