const assert = require("node:assert/strict");
const test = require("node:test");
const { Place } = require("../../src/modules/places/place.model");

const valid = { name: "Water point", type: "WATER", location: { type: "Point", coordinates: [67.11, 24.93] } };
const invalidPaths = (overrides) =>
  Object.keys(new Place({ ...valid, ...overrides }).validateSync()?.errors ?? {});

test("a place is active and real unless stated otherwise", () => {
  const place = new Place(valid);
  assert.deepEqual(invalidPaths({}), []);
  assert.deepEqual([place.isActive, place.isDemo, place.address], [true, false, undefined]);
});

test("enforces the name, the four types and [lng, lat] coordinates", () => {
  assert.deepEqual(invalidPaths({ name: "  " }), ["name"]);
  assert.deepEqual(invalidPaths({ type: "PARK" }), ["type"]);
  for (const type of ["SHADE", "GARBAGE_POINT", "DUSTBIN"]) assert.deepEqual(invalidPaths({ type }), []);
  assert.ok(invalidPaths({ location: { type: "Point", coordinates: [24.93, 97] } }).includes("location.coordinates"));
  assert.ok(invalidPaths({ location: undefined }).includes("location"));
});

test("has exactly the fields and the index of the plan", () => {
  const paths = Object.keys(Place.schema.paths).filter((path) => !["_id", "__v", "createdAt", "updatedAt"].includes(path));
  assert.deepEqual(paths.sort(), ["address", "isActive", "isDemo", "location", "name", "type"]);
  assert.deepEqual(Place.schema.indexes().map(([keys]) => keys), [{ location: "2dsphere" }]);
});
