const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const jwt = require("jsonwebtoken");
const { startTestApi } = require("../support/test-api");

const PASSWORD = "correct-horse";
const EMAIL = "ali@example.com";
let api;
let User;
let registered;

before(async () => {
  api = await startTestApi();
  ({ User } = require("../../src/modules/users/user.model"));
  registered = await api.request("POST", "/api/v1/auth/register", {
    body: { name: "Ali", email: EMAIL, password: PASSWORD },
  });
});

after(() => api?.stop());

const login = (body) => api.request("POST", "/api/v1/auth/login", { body });

test("logs in with the exact CG-01 shape", async () => {
  const { status, body } = await login({ email: " ALI@example.com ", password: PASSWORD });

  assert.equal(status, 200);
  assert.deepEqual(Object.keys(body).sort(), ["data", "success"]);
  assert.deepEqual(Object.keys(body.data).sort(), ["accessToken", "refreshToken", "user"]);
  assert.deepEqual(body.data.user, registered.body.data.user);
  assert.deepEqual(Object.keys(body.data.user), ["id", "name", "email", "role", "language"]);
});

test("the access token is HS256, lasts 15 minutes and carries only the user id", async () => {
  const { body } = await login({ email: EMAIL, password: PASSWORD });
  const { header, payload } = jwt.verify(body.data.accessToken, process.env.JWT_ACCESS_SECRET, { complete: true });

  assert.equal(header.alg, "HS256");
  assert.equal(payload.exp - payload.iat, 15 * 60);
  assert.deepEqual(Object.keys(payload).sort(), ["exp", "iat", "sub"]);
  assert.equal(payload.sub, body.data.user.id);
});

test("wrong email, wrong password and inactive account return the same error", async () => {
  await api.request("POST", "/api/v1/auth/register", {
    body: { name: "Sana", email: "suspended@example.com", password: PASSWORD },
  });
  await User.updateOne({ email: "suspended@example.com" }, { status: "SUSPENDED" });

  const wrongEmail = await login({ email: "nobody@example.com", password: PASSWORD });
  const wrongPassword = await login({ email: EMAIL, password: "wrong-password" });
  const suspended = await login({ email: "suspended@example.com", password: PASSWORD });

  assert.equal(wrongEmail.status, 401);
  assert.deepEqual(wrongEmail.body, {
    success: false,
    error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password", details: [] },
  });
  for (const other of [wrongPassword, suspended]) {
    assert.equal(other.status, wrongEmail.status);
    assert.deepEqual(other.body, wrongEmail.body);
  }
});

test("operator injection and missing fields return 400", async () => {
  for (const body of [
    {},
    { email: EMAIL },
    { email: { $ne: null }, password: PASSWORD },
    { email: EMAIL, password: { $ne: null } },
  ]) {
    const result = await login(body);
    assert.equal(result.status, 400, JSON.stringify(body));
    assert.equal(result.body.error.code, "VALIDATION_ERROR");
  }
});
