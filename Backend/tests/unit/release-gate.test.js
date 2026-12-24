const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const path = require("node:path");
const { after, before, test } = require("node:test");
const { assertReleaseAllowed, findReleaseBlockers } = require("../../src/config/release-gate");

const OTHER_COMMIT = "0123456789abcdef0123456789abcdef01234567";
const config = {
  NODE_ENV: "production",
  TRUST_PROXY_HOPS: "1",
  MONGODB_URI: "mongodb+srv://user:db-password@cluster.example.net/saaf",
  JWT_ACCESS_SECRET: "a".repeat(32),
  JWT_REFRESH_SECRET: "b".repeat(32),
  CORS_ORIGINS: "https://saaf.example.com",
  CLOUDINARY_CLOUD_NAME: "cloud",
  CLOUDINARY_API_KEY: "key",
  CLOUDINARY_API_SECRET: "secret",
};
let checkout;
let plainFolder;
let commit;

const run = (...args) =>
  execFileSync(
    "git",
    ["-C", checkout, "-c", "user.name=Test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", ...args],
    { encoding: "utf8" },
  ).trim();

before(() => {
  checkout = mkdtempSync(path.join(tmpdir(), "release-gate-"));
  plainFolder = mkdtempSync(path.join(tmpdir(), "release-gate-"));
  run("init", "--quiet");
  writeFileSync(path.join(checkout, "app.js"), "1\n");
  run("add", ".");
  run("commit", "--quiet", "-m", "release");
  commit = run("rev-parse", "HEAD");
});

after(() => {
  for (const folder of [checkout, plainFolder]) rmSync(folder, { recursive: true, force: true });
});

const blockers = (overrides, directory = checkout) => findReleaseBlockers({ ...config, ...overrides }, { directory });

test("exactly the approved commit may run", () => {
  assert.deepEqual(blockers({ RELEASE_APPROVED_COMMIT: commit }), []);
  assert.doesNotThrow(() =>
    assertReleaseAllowed({ ...config, RELEASE_APPROVED_COMMIT: commit }, { directory: checkout }),
  );
});

test("a missing, wrong or shortened approval blocks the start", () => {
  for (const approval of [undefined, OTHER_COMMIT]) {
    const found = blockers({ RELEASE_APPROVED_COMMIT: approval });
    assert.equal(found.length, 1);
    assert.match(found[0], /is not approved/);
  }
  for (const approval of ["true", "*", commit.slice(0, 7), commit.toUpperCase()]) {
    assert.ok(blockers({ RELEASE_APPROVED_COMMIT: approval }).length > 0, approval);
  }
});

test("a git checkout cannot be disguised as another commit", () => {
  const found = blockers({ RELEASE_COMMIT: OTHER_COMMIT, RELEASE_APPROVED_COMMIT: OTHER_COMMIT });
  assert.match(found[0], new RegExp(`${commit} is not approved`));
});

test("without git history the host must name the commit", () => {
  assert.match(blockers({ RELEASE_APPROVED_COMMIT: OTHER_COMMIT }, plainFolder)[0], /commit is unknown/);
  assert.deepEqual(blockers({ RELEASE_APPROVED_COMMIT: OTHER_COMMIT, RELEASE_COMMIT: OTHER_COMMIT }, plainFolder), []);
  assert.match(blockers({ RELEASE_APPROVED_COMMIT: commit, RELEASE_COMMIT: OTHER_COMMIT }, plainFolder)[0], /not approved/);
});

test("approval does not excuse unsafe settings", () => {
  const found = blockers({ RELEASE_APPROVED_COMMIT: commit, JWT_ACCESS_SECRET: "short" });
  assert.equal(found.length, 1);
  assert.throws(
    () => assertReleaseAllowed({ ...config, CORS_ORIGINS: "", RELEASE_APPROVED_COMMIT: commit }, { directory: checkout }),
    /Production start refused/,
  );
});

test("changed files and the next commit need a new approval", () => {
  writeFileSync(path.join(checkout, "app.js"), "2\n");
  assert.deepEqual(blockers({ RELEASE_APPROVED_COMMIT: commit }), ["Tracked files differ from the commit"]);
  run("commit", "--quiet", "-am", "next release");
  assert.match(blockers({ RELEASE_APPROVED_COMMIT: commit })[0], /is not approved/);
});
