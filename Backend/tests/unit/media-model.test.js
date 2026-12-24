const assert = require("node:assert/strict");
const test = require("node:test");
const { Types } = require("mongoose");
const { Media } = require("../../src/modules/media/media.model");

const valid = () => ({
  ownerId: new Types.ObjectId(),
  publicId: "p",
  url: "https://cdn/p.jpg",
  mimeType: "image/jpeg",
  sizeBytes: 10,
  purpose: "REPORT",
});
const invalidPaths = (overrides) =>
  Object.keys(new Media({ ...valid(), ...overrides }).validateSync()?.errors ?? {});

test("accepts valid media, unattached by default", () => {
  assert.deepEqual(invalidPaths({}), []);
  assert.equal(new Media(valid()).attachedTo, null);
});

test("rejects missing references and values outside the plan", () => {
  assert.deepEqual(invalidPaths({ ownerId: undefined, publicId: "", url: "" }).sort(), ["ownerId", "publicId", "url"]);
  assert.deepEqual(invalidPaths({ mimeType: "image/svg+xml" }), ["mimeType"]);
  assert.deepEqual(invalidPaths({ purpose: "AVATAR" }), ["purpose"]);
  assert.deepEqual(invalidPaths({ sizeBytes: 0 }), ["sizeBytes"]);
});
