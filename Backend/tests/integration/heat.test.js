const assert = require("node:assert/strict");
const { after, afterEach, before, beforeEach, mock, test } = require("node:test");
const { ORIGIN, createPlace } = require("../support/places");
const { startTestApi } = require("../support/test-api");

let api;
let Place;
let weather;

before(async () => {
  api = await startTestApi();
  ({ Place } = require("../../src/modules/places/place.model"));
  ({ weather } = require("../../src/adapters/weather"));
});

after(() => api?.stop());
beforeEach(() => Place.deleteMany({}));
afterEach(() => mock.restoreAll());

const heat = (params = {}) => api.request("GET", `/api/v1/heat?${new URLSearchParams({ ...ORIGIN, ...params })}`);
const setTemperature = (answer) => mock.method(weather, "getApparentTemperature", answer);

test("a guest gets the exact contract", async () => {
  const place = await createPlace(320, { name: "Demo Water Point", address: "Block 13", isDemo: true });
  const provider = setTemperature(async () => 43);
  const { status, body } = await heat();
  assert.equal(status, 200);
  assert.deepEqual(body, {
    success: true,
    data: {
      level: "DANGER",
      feelsLikeC: 43,
      simulated: false,
      advice: ["Paani piyen", "Dhoop se bachein"],
      places: [
        {
          id: place.id,
          name: "Demo Water Point",
          type: "WATER",
          address: "Block 13",
          location: { lng: 67.11, lat: body.data.places[0].location.lat },
          distanceM: 320,
          isDemo: true,
        },
      ],
    },
  });
  assert.deepEqual(provider.mock.calls[0].arguments, [ORIGIN]);
});

test("each temperature band has its level", async () => {
  for (const [temperature, level] of [[37.9, "NORMAL"], [38, "CAUTION"], [41.9, "CAUTION"], [42, "DANGER"]]) {
    setTemperature(async () => temperature);
    const { body } = await heat();
    assert.deepEqual([body.data.level, body.data.feelsLikeC], [level, temperature]);
  }
});

test("when the provider fails, the level is UNKNOWN and places still arrive", async () => {
  await createPlace(100);
  setTemperature(async () => {
    throw new Error("secret provider detail");
  });
  const { status, body } = await heat();
  assert.equal(status, 200);
  assert.deepEqual(
    [body.data.level, body.data.feelsLikeC, body.data.simulated, body.data.advice, body.data.places.length],
    ["UNKNOWN", null, false, ["Paani piyen"], 1],
  );
  assert.equal(JSON.stringify(body).includes("secret"), false);
});

test("lists active water and shade within 2 km, nearest first", async () => {
  await createPlace(1500, { name: "far", type: "SHADE" });
  await createPlace(200, { name: "near" });
  await createPlace(2100, { name: "outside" });
  await createPlace(50, { name: "inactive", isActive: false });
  await createPlace(60, { name: "dustbin", type: "DUSTBIN" });
  await createPlace(70, { name: "garbage", type: "GARBAGE_POINT" });
  setTemperature(async () => 30);
  const { body } = await heat();
  assert.deepEqual(body.data.places.map((place) => place.name), ["near", "far"]);
});

test("a database failure is an error, not an empty list", async () => {
  setTemperature(async () => 30);
  mock.method(Place, "aggregate", async () => {
    throw new Error("secret database detail");
  });
  const { status, body } = await heat();
  assert.deepEqual([status, body.error.code], [500, "INTERNAL_ERROR"]);
  assert.equal(JSON.stringify(body).includes("secret"), false);
});

test("a valid position is required", async () => {
  const provider = setTemperature(async () => 30);
  for (const params of [{ lat: "" }, { lat: "91" }, { lng: "181" }, { lat: "abc" }]) {
    const { status, body } = await heat(params);
    assert.deepEqual([status, body.error.code], [400, "VALIDATION_ERROR"], JSON.stringify(params));
  }
  assert.equal((await api.request("GET", "/api/v1/heat")).status, 400);
  assert.equal(provider.mock.callCount(), 0);
});
