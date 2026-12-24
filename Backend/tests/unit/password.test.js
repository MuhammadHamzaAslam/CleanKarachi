const assert = require("node:assert/strict");
const test = require("node:test");
const { hashPassword, verifyPassword } = require("../../src/modules/auth/password.service");

test("verifies only the correct password", async () => {
  const hash = await hashPassword("correct-horse");
  assert.equal(await verifyPassword("correct-horse", hash), true);
  assert.equal(await verifyPassword("wrong", hash), false);
});

test("never verifies without a stored hash", async () => {
  assert.equal(await verifyPassword("no-such-account", undefined), false);
});

test("does not accept extra characters beyond the bcrypt limit", async () => {
  const password = "a".repeat(72);
  const hash = await hashPassword(password);
  assert.equal(await verifyPassword(password, hash), true);
  assert.equal(await verifyPassword(`${password}b`, hash), false);
});
