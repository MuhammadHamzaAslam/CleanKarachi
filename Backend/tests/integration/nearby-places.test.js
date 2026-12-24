const assert = require("node:assert/strict");
const { after, before, beforeEach, test } = require("node:test");
const { ORIGIN, createPlace } = require("../support/places");
const { startTestApi } = require("../support/test-api");

let api;
let Place;

before(async () => {
  api = await startTestApi();
  ({ Place } = require("../../src/modules/places/place.model"));
});

after(() => api?.stop());
beforeEach(() => Place.deleteMany({}));

const nearby = (params = {}) =>
  api.request("GET", `/api/v1/places/nearby?${new URLSearchParams({ ...ORIGIN, ...params })}`);
const names = (result) => result.body.data.map((place) => place.name);

test("a guest gets places nearest first, 2 km by default and 10 km at most", async () => {
  await createPlace(9900, { name: "9900" });
  await createPlace(300, { name: "300", type: "SHADE" });
  await createPlace(1900, { name: "1900" });
  await createPlace(10_200, { name: "10200" });

  const near = await nearby();
  assert.equal(near.status, 200);
  assert.deepEqual(names(near), ["300", "1900"]);
  assert.deepEqual(near.body.meta, { page: 1, limit: 20, hasMore: false });
  assert.deepEqual(Object.keys(near.body.data[0]).sort(), ["distanceM", "id", "isDemo", "location", "name", "type"]);
  assert.ok(Math.abs(near.body.data[0].distanceM - 300) <= 1);
  assert.deepEqual(names(await nearby({ radiusM: 10_000 })), ["300", "1900", "9900"]);
});

test("filters by type and never shows other or inactive places", async () => {
  await createPlace(100, { name: "water" });
  await createPlace(200, { name: "shade", type: "SHADE" });
  await createPlace(10, { name: "dustbin", type: "DUSTBIN" });
  await createPlace(20, { name: "inactive", isActive: false });
  assert.deepEqual(names(await nearby()), ["water", "shade"]);
  assert.deepEqual(names(await nearby({ type: "WATER" })), ["water"]);
  assert.deepEqual(names(await nearby({ type: "SHADE" })), ["shade"]);
  assert.equal((await nearby({ type: "DUSTBIN" })).status, 400);
});

test("pages are stable when distances are equal", async () => {
  for (let index = 0; index < 5; index += 1) await createPlace(100, { name: String(index) });
  const pages = [];
  for (const page of [1, 2, 3]) pages.push(await nearby({ page, limit: 2 }));
  assert.deepEqual(pages.map((page) => page.body.meta.hasMore), [true, true, false]);
  assert.equal(new Set(pages.flatMap(names)).size, 5);
});

test("no places is an empty list", async () => {
  const { status, body } = await nearby();
  assert.deepEqual([status, body.data], [200, []]);
});

test("position, radius and page are validated and bounded", async () => {
  for (const params of [
    { lat: "" }, { lat: "91" }, { lng: "-181" }, { lat: "NaN" },
    { radiusM: "10001" }, { radiusM: "0" }, { limit: "51" }, { page: "101" }, { page: "0" },
  ]) {
    const { status, body } = await nearby(params);
    assert.deepEqual([status, body.error.code], [400, "VALIDATION_ERROR"], JSON.stringify(params));
  }
});

test("places cannot be written through the public API", async () => {
  for (const method of ["POST", "PUT", "DELETE"]) {
    assert.equal((await api.request(method, "/api/v1/places/nearby", { body: {} })).status, 404);
  }
});
