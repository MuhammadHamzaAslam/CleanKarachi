const assert = require("node:assert/strict");
const { after, afterEach, before, beforeEach, mock, test } = require("node:test");
const { ORIGIN, createPlace } = require("../support/places");
const { startTestApi } = require("../support/test-api");

let api;
let provider;

before(async () => {
  api = await startTestApi();
  await createPlace(100);
});

after(() => api?.stop());

beforeEach(() => {
  const { weather } = require("../../src/adapters/weather");
  provider = mock.method(weather, "getApparentTemperature", async () => 25);
});

afterEach(() => {
  mock.restoreAll();
  delete process.env.DEMO_MODE;
});

const heat = (params = {}, headers = {}) =>
  api.request("GET", `/api/v1/heat?${new URLSearchParams({ ...ORIGIN, ...params })}`, { headers });
const summary = ({ body }) => [body.data.level, body.data.feelsLikeC, body.data.simulated];

test("in demo mode each level can be simulated, is marked, and keeps real places", async () => {
  process.env.DEMO_MODE = "true";
  assert.deepEqual(summary(await heat({ simulate: "NORMAL" })), ["NORMAL", 32, true]);
  assert.deepEqual(summary(await heat({ simulate: "CAUTION" })), ["CAUTION", 40, true]);
  const danger = await heat({ simulate: "DANGER" });
  assert.deepEqual(summary(danger), ["DANGER", 43, true]);
  assert.deepEqual(danger.body.data.advice, ["Paani piyen", "Dhoop se bachein"]);
  assert.equal(danger.body.data.places.length, 1);
  assert.equal(provider.mock.callCount(), 0);
});

test("demo mode without a request still reports the real weather", async () => {
  process.env.DEMO_MODE = "true";
  assert.deepEqual(summary(await heat()), ["NORMAL", 25, false]);
});

test("outside demo mode a simulation is ignored", async () => {
  for (const value of [undefined, "false"]) {
    if (value) process.env.DEMO_MODE = value;
    const { status, body } = await heat({ simulate: "DANGER" });
    assert.equal(status, 200);
    assert.deepEqual(summary({ body }), ["NORMAL", 25, false]);
  }
});

test("a client cannot switch demo mode on", async () => {
  const attempts = [
    heat({ simulate: "DANGER", DEMO_MODE: "true", demoMode: "true", simulated: "true", feelsLikeC: "50" }),
    heat({ simulate: "DANGER" }, { "x-demo-mode": "true", cookie: "DEMO_MODE=true" }),
  ];
  for (const result of await Promise.all(attempts)) {
    assert.deepEqual(summary(result), ["NORMAL", 25, false]);
  }
});

test("only the three real levels are accepted", async () => {
  process.env.DEMO_MODE = "true";
  for (const simulate of ["UNKNOWN", "danger", "", "43", "constructor"]) {
    assert.equal((await heat({ simulate })).status, 400, simulate);
  }
});
