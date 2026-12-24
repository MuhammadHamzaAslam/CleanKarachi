const assert = require("node:assert/strict");
const test = require("node:test");
const { ensureIndexes } = require("../../src/database/indexes");
const { disconnectDatabase, isDatabaseReady } = require("../../src/database/mongoose");

test("database is not ready before a connection is established", () => {
  assert.equal(isDatabaseReady(), false);
});

test("index bootstrap accepts an empty model registry", async () => {
  await assert.doesNotReject(() => ensureIndexes([]));
});

test("disconnect is safe when no connection exists", async () => {
  await assert.doesNotReject(() => disconnectDatabase());
});
