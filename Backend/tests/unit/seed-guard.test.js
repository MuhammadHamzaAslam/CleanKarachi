const assert = require("node:assert/strict");
const test = require("node:test");
const { demoPlaces } = require("../../src/scripts/demo-places");
const { assertSeedAllowed } = require("../../src/scripts/seed");

test("the seed never runs in production, even in demo mode", () => {
  assert.throws(() => assertSeedAllowed({ NODE_ENV: "production", DEMO_MODE: true }), /production/);
  assert.throws(() => assertSeedAllowed({ NODE_ENV: "development", DEMO_MODE: false }), /DEMO_MODE/);
  assert.doesNotThrow(() => assertSeedAllowed({ NODE_ENV: "development", DEMO_MODE: true }));
});

test("sample places are unique, labelled as demo and inside Karachi", () => {
  assert.equal(new Set(demoPlaces.map((place) => place._id)).size, demoPlaces.length);
  for (const { name, address, type, isDemo, location } of demoPlaces) {
    assert.equal(isDemo, true);
    assert.match(name, /^Demo /);
    assert.match(address, /^Sample data/);
    assert.ok(["WATER", "SHADE"].includes(type));
    const [lng, lat] = location.coordinates;
    assert.ok(lng > 66.8 && lng < 67.4 && lat > 24.7 && lat < 25.1, name);
  }
});
