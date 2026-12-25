const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { startTestApi } = require("../support/test-api");

const PATH = "/api/v1/auth/register";
const PASSWORD = "correct-horse";
let api;
let User;

before(async () => {
  api = await startTestApi();
  ({ User } = require("../../src/modules/users/user.model"));
});

after(() => api?.stop());

const register = (body) => api.request("POST", PATH, { body });

test("registers a citizen with the exact CG-01 shape", async () => {
  const { status, body } = await register({
    name: " Ali ",
    email: "Ali@Example.com",
    password: PASSWORD,
    language: "en",
  });

  assert.equal(status, 201);
  assert.deepEqual(Object.keys(body).sort(), ["data", "success"]);
  assert.deepEqual(Object.keys(body.data).sort(), ["accessToken", "refreshToken", "user"]);
  assert.match(body.data.accessToken, /^[\w-]+\.[\w-]+\.[\w-]+$/);
  assert.deepEqual(body.data.user, {
    id: body.data.user.id,
    name: "Ali",
    email: "ali@example.com",
    role: "CITIZEN",
    language: "en",
  });

  const stored = await User.findById(body.data.user.id).select("+passwordHash");
  assert.match(stored.passwordHash, /^\$2[aby]\$12\$/);
  assert.equal(stored.status, "ACTIVE");
});

test("user-controlled privilege fields cannot create a staff account", async () => {
  for (const [index, role] of ["staff", "ADMIN", "SUPERVISOR", "TEAM_HEAD"].entries()) {
    const email = `escalate${index}@example.com`;
    const { status, body } = await register({
      name: "Mallory",
      email,
      password: PASSWORD,
      role,
      status: "SUSPENDED",
      teamId: "507f1f77bcf86cd799439011",
      passwordHash: "attacker",
    });

    assert.equal(status, 201);
    assert.equal(body.data.user.role, "CITIZEN");
    const stored = await User.findOne({ email }).select("+passwordHash").lean();
    assert.equal(stored.role, "CITIZEN");
    assert.equal(stored.status, "ACTIVE");
    assert.equal(stored.teamId, undefined);
    assert.notEqual(stored.passwordHash, "attacker");
  }
  assert.equal(await User.countDocuments({ role: { $ne: "CITIZEN" } }), 0);
});

test("duplicate email returns 409 EMAIL_TAKEN, ignoring case", async () => {
  await register({ name: "First", email: "taken@example.com", password: PASSWORD });
  const { status, body } = await register({ name: "Second", email: "TAKEN@example.com", password: PASSWORD });
  assert.equal(status, 409);
  assert.equal(body.error.code, "EMAIL_TAKEN");
});
