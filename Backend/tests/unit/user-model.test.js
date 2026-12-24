const assert = require("node:assert/strict");
const test = require("node:test");
const { User } = require("../../src/modules/users/user.model");

const validUser = {
  name: "Ali",
  email: "ali@example.com",
  passwordHash: "hash",
  role: "CITIZEN",
  status: "ACTIVE",
};

const invalidPaths = (overrides) =>
  Object.keys(new User({ ...validUser, ...overrides }).validateSync()?.errors ?? {});

test("accepts a valid user, normalizes email and defaults language", () => {
  const user = new User({ ...validUser, email: "  Ali@Example.COM " });
  assert.equal(user.validateSync(), undefined);
  assert.equal(user.email, "ali@example.com");
  assert.equal(user.language, "roman-ur");
});

test("enforces name length", () => {
  assert.deepEqual(invalidPaths({ name: "A" }), ["name"]);
  assert.deepEqual(invalidPaths({ name: "A".repeat(81) }), ["name"]);
  assert.deepEqual(invalidPaths({ name: "A".repeat(80) }), []);
});

test("rejects values outside the locked enums", () => {
  assert.deepEqual(invalidPaths({ role: "staff" }), ["role"]);
  assert.deepEqual(invalidPaths({ status: "DELETED" }), ["status"]);
  assert.deepEqual(invalidPaths({ language: "fr" }), ["language"]);
});

test("requires role, status and passwordHash explicitly", () => {
  const paths = invalidPaths({ role: undefined, status: undefined, passwordHash: undefined });
  assert.deepEqual(paths.sort(), ["passwordHash", "role", "status"]);
});
