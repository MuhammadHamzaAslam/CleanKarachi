import assert from "node:assert/strict";
import test from "node:test";
import { ensureIndexes } from "../../src/database/indexes";
import { disconnectDatabase, isDatabaseReady } from "../../src/database/mongoose";

test("database is not ready before a connection is established", () => {
  assert.equal(isDatabaseReady(), false);
});

test("index bootstrap accepts an empty model registry", async () => {
  await assert.doesNotReject(() => ensureIndexes([]));
});

test("disconnect is safe when no connection exists", async () => {
  await assert.doesNotReject(() => disconnectDatabase());
});
