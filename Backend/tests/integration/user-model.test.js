const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { startTestDatabase } = require("../support/test-database");

let database;
let User;

before(async () => {
  database = await startTestDatabase();
  ({ User } = require("../../src/modules/users/user.model"));
});

after(() => database?.stop());

const build = (email) => ({ name: "Ali", email, passwordHash: "hash", role: "CITIZEN", status: "ACTIVE" });

test("creates a unique email index", async () => {
  const indexes = await User.collection.indexes();
  assert.equal(indexes.find((index) => index.key.email === 1)?.unique, true);
});

test("the database rejects duplicate emails regardless of case", async () => {
  await User.create(build("dup@example.com"));
  await assert.rejects(() => User.create(build("DUP@example.com")), { code: 11000 });
});

test("passwordHash is hidden unless explicitly selected, and timestamps exist", async () => {
  await User.create(build("hidden@example.com"));
  const user = await User.findOne({ email: "hidden@example.com" });
  assert.equal(user.passwordHash, undefined);
  assert.ok(user.createdAt && user.updatedAt);

  const withHash = await User.findOne({ email: "hidden@example.com" }).select("+passwordHash");
  assert.equal(withHash.passwordHash, "hash");
});
