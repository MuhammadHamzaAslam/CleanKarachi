const assert = require("node:assert/strict");
const { after, before, beforeEach, test } = require("node:test");
const jwt = require("jsonwebtoken");
const { createAccount } = require("../support/reports");
const { startTestApi } = require("../support/test-api");

const DAY = 24 * 60 * 60 * 1000;
let api;
let Session;
let User;
let sessions;
let account;
let token;

before(async () => {
  api = await startTestApi();
  ({ Session } = require("../../src/modules/auth/session.model"));
  ({ User } = require("../../src/modules/users/user.model"));
  sessions = require("../../src/modules/auth/session.service");
});

after(() => api?.stop());

beforeEach(async () => {
  account = await createAccount();
  token = await sessions.startSession(account.id);
});

const refresh = (refreshToken) => api.request("POST", "/api/v1/auth/refresh", { body: { refreshToken } });
const logout = (refreshToken, accessToken = account.token) =>
  api.request("POST", "/api/v1/auth/logout", { body: { refreshToken }, token: accessToken });
const nextToken = async (current) => {
  const { status, body } = await refresh(current);
  assert.equal(status, 200);
  return body.data.refreshToken;
};
const assertRejected = async (refreshToken) => {
  const { status, body } = await refresh(refreshToken);
  assert.equal(status, 401);
  assert.deepEqual(body, {
    success: false,
    error: { code: "UNAUTHENTICATED", message: "Authentication required", details: [] },
  });
};

test("register and login each start a session of 30 days, stored only as a hash", async () => {
  const credentials = { email: "ali@example.com", password: "correct-horse" };
  const registered = await api.request("POST", "/api/v1/auth/register", { body: { name: "Ali", ...credentials } });
  const loggedIn = await api.request("POST", "/api/v1/auth/login", { body: credentials });
  const tokens = [registered, loggedIn].map(({ body }) => body.data.refreshToken);
  for (const value of tokens) assert.match(value, /^[\w-]{43}$/);

  const stored = await Session.find({ userId: registered.body.data.user.id }).lean();
  assert.equal(new Set(stored.map((item) => item.familyId)).size, 2);
  for (const item of stored) {
    assert.ok(Math.abs(item.expiresAt - Date.now() - 30 * DAY) < 60_000);
    for (const value of tokens) assert.equal(JSON.stringify(item).includes(value), false);
  }
});

test("a refresh returns a working new pair", async () => {
  const { status, body } = await refresh(token);
  assert.equal(status, 200);
  assert.deepEqual(Object.keys(body.data).sort(), ["accessToken", "refreshToken"]);
  assert.notEqual(body.data.refreshToken, token);
  const me = await api.request("GET", "/api/v1/auth/me", { token: body.data.accessToken });
  assert.equal(me.body.data.id, account.id);
  await nextToken(body.data.refreshToken);
});

test("a used token that comes back ends that login, and only that one", async () => {
  const otherDevice = await sessions.startSession(account.id);
  const second = await nextToken(token);
  const third = await nextToken(second);
  await assertRejected(token);
  await assertRejected(third);
  await nextToken(otherDevice);
});

test("expired, revoked, unknown and foreign-type tokens get the same answer", async () => {
  await Session.updateOne({ tokenHash: sessions.hashToken(token) }, { expiresAt: new Date(Date.now() - 1) });
  await assertRejected(token);

  const revoked = await sessions.startSession(account.id);
  await Session.updateOne({ tokenHash: sessions.hashToken(revoked) }, { revokedAt: new Date() });
  await assertRejected(revoked);

  const { tokenHash } = await Session.findOne({ userId: account.id }).lean();
  const signed = jwt.sign({}, process.env.JWT_REFRESH_SECRET, { subject: account.id });
  for (const value of ["unknown", tokenHash, account.token, signed]) await assertRejected(value);
});

test("a refresh token is not an access token", async () => {
  assert.equal((await api.request("GET", "/api/v1/auth/me", { token })).status, 401);
});

test("of parallel refreshes exactly one wins, and the reuse ends the login", async () => {
  for (let round = 0; round < 5; round += 1) {
    const current = await sessions.startSession(account.id);
    const results = await Promise.all(Array.from({ length: 6 }, () => refresh(current)));
    const winners = results.filter(({ status }) => status === 200);
    assert.equal(winners.length, 1);
    assert.ok(results.every(({ status }) => status === 200 || status === 401));
    await assertRejected(winners[0].body.data.refreshToken);
  }
});

test("a suspended user cannot refresh, and does not get the session back later", async () => {
  await User.updateOne({ _id: account.id }, { status: "SUSPENDED" });
  await assertRejected(token);
  await User.updateOne({ _id: account.id }, { status: "ACTIVE" });
  await assertRejected(token);
});

test("logout ends this login only, and can be repeated", async () => {
  const otherDevice = await sessions.startSession(account.id);
  const current = await nextToken(token);
  for (let round = 0; round < 2; round += 1) {
    const { status, body } = await logout(current);
    assert.equal(status, 200);
    assert.deepEqual(body, { success: true, data: null });
  }
  await assertRejected(current);
  await nextToken(otherDevice);
});

test("logout during a refresh leaves no usable token behind", async () => {
  for (let round = 0; round < 8; round += 1) {
    const current = await sessions.startSession(account.id);
    const [refreshed, loggedOut] = await Promise.all([refresh(current), logout(current)]);
    assert.equal(loggedOut.status, 200);
    if (refreshed.status === 200) await assertRejected(refreshed.body.data.refreshToken);
    else assert.equal(refreshed.status, 401);
  }
});

test("logout in the middle of a refresh waits for it and ends the new token too", async () => {
  // Holds the refresh between using the old token and storing the new one.
  let resume;
  let reached;
  const paused = new Promise((resolve) => (resume = resolve));
  const midway = new Promise((resolve) => (reached = resolve));
  const rotation = sessions.rotateToken(token, async () => {
    reached();
    await paused;
    return true;
  });
  await midway;
  const ending = sessions.endSession({ userId: account.id, refreshToken: token });
  await new Promise((resolve) => setTimeout(resolve, 300));
  resume();
  const [rotated] = await Promise.all([rotation, ending]);
  await assertRejected(rotated.refreshToken);
});

test("a user cannot end another user's session", async () => {
  const stranger = await createAccount();
  const attempt = await logout(token, stranger.token);
  const unknown = await logout("unknown", stranger.token);
  assert.deepEqual([attempt.status, attempt.body], [unknown.status, unknown.body]);
  await nextToken(token);
});

test("logout needs a signed-in user, and both routes need a text token", async () => {
  assert.equal((await api.request("POST", "/api/v1/auth/logout", { body: { refreshToken: token } })).status, 401);
  for (const body of [{}, { refreshToken: "" }, { refreshToken: { $ne: null } }, { refreshToken: "x".repeat(513) }]) {
    for (const [path, options] of [["refresh", {}], ["logout", { token: account.token }]]) {
      const result = await api.request("POST", `/api/v1/auth/${path}`, { body, ...options });
      assert.deepEqual([result.status, result.body.error.code], [400, "VALIDATION_ERROR"]);
    }
  }
  await nextToken(token);
});

test("expired sessions are removed by a TTL index", async () => {
  const indexes = await Session.collection.indexes();
  assert.equal(indexes.find((index) => index.key.expiresAt)?.expireAfterSeconds, 0);
  assert.equal(indexes.find((index) => index.key.tokenHash)?.unique, true);
});
