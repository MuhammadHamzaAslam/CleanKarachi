const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const express = require("express");
const jwt = require("jsonwebtoken");
const { startTestApi } = require("../support/test-api");

const PATH = "/api/v1/auth/me";
let api;
let User;
let account;

const register = async (email, extra = {}) => {
  const { body } = await api.request("POST", "/api/v1/auth/register", {
    body: { name: "Ali", email, password: "correct-horse", ...extra },
  });
  return body.data;
};

const assertUnauthenticated = (result) => {
  assert.equal(result.status, 401);
  assert.equal(result.body.error.code, "UNAUTHENTICATED");
};

before(async () => {
  api = await startTestApi();
  ({ User } = require("../../src/modules/users/user.model"));
  account = await register("ali@example.com");
});

after(() => api?.stop());

test("/me returns only the CG-01 user object as data", async () => {
  const { status, body } = await api.request("GET", PATH, { token: account.accessToken });
  assert.equal(status, 200);
  assert.deepEqual(body, { success: true, data: account.user });
});

test("rejects missing, malformed, forged and expired tokens", async () => {
  const sub = account.user.id;
  const secret = process.env.JWT_ACCESS_SECRET;
  const sign = (key, options = {}, payload = {}) => jwt.sign(payload, key, { subject: sub, ...options });

  assertUnauthenticated(await api.request("GET", PATH));
  assertUnauthenticated(await api.request("GET", PATH, { headers: { authorization: account.accessToken } }));
  for (const token of [
    "garbage",
    sign("other-secret"),
    sign(process.env.JWT_REFRESH_SECRET),
    sign(secret, { expiresIn: -1 }),
    sign(secret, { algorithm: "HS512" }),
    sign("", { algorithm: "none" }),
    jwt.sign({}, secret),
    jwt.sign({}, secret, { subject: "not-an-id" }),
    jwt.sign({}, secret, { subject: "507f1f77bcf86cd799439011" }),
  ]) {
    assertUnauthenticated(await api.request("GET", PATH, { token }));
  }
});

test("a suspended user loses access immediately", async () => {
  const suspended = await register("suspended@example.com");
  await User.updateOne({ _id: suspended.user.id }, { status: "SUSPENDED" });
  assertUnauthenticated(await api.request("GET", PATH, { token: suspended.accessToken }));
});

test("requireRole reads the role from the database, not from the client", async () => {
  const { requireAuth, requireRole } = require("../../src/modules/auth/auth.middleware");
  const { errorHandler } = require("../../src/common/middleware/error-handler");
  const app = express();
  app.get("/staff", requireAuth, requireRole("SUPERVISOR", "ADMIN"), (_req, res) => res.json({ ok: true }));
  app.use(errorHandler);
  const server = await new Promise((resolve) => {
    const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
  });
  const get = (token) =>
    fetch(`http://127.0.0.1:${server.address().port}/staff`, {
      headers: token ? { authorization: `Bearer ${token}` } : {},
    });

  try {
    assert.equal((await get()).status, 401);

    const { user, accessToken } = await register("staff@example.com", { role: "ADMIN" });
    const denied = await get(accessToken);
    assert.equal(denied.status, 403);
    assert.equal((await denied.json()).error.code, "FORBIDDEN");

    const forged = jwt.sign({ role: "ADMIN" }, process.env.JWT_ACCESS_SECRET, { subject: user.id });
    assert.equal((await get(forged)).status, 403);

    await User.updateOne({ _id: user.id }, { role: "SUPERVISOR" });
    assert.equal((await get(accessToken)).status, 200);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
