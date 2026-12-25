const assert = require("node:assert/strict");
const { after, afterEach, before, beforeEach, mock, test } = require("node:test");
const { ORIGIN, createPlace } = require("../support/places");
const { createAccount } = require("../support/reports");
const { startTestApi } = require("../support/test-api");

const PATH = "/api/v1/admin/places";
const MISSING_ID = "507f1f77bcf86cd799439011";
const NEW_PLACE = { name: "Water Point", type: "WATER", location: { lng: 67.11, lat: 24.93 } };
let api;
let Place;
let admin;

before(async () => {
  api = await startTestApi();
  ({ Place } = require("../../src/modules/places/place.model"));
  admin = await createAccount({ role: "ADMIN" });
});

after(() => api?.stop());
beforeEach(() => Place.deleteMany({}));
afterEach(() => mock.restoreAll());

const send = (method, path = "", body, token = admin.token) => api.request(method, `${PATH}${path}`, { body, token });
const nearbyNames = async () => {
  const query = new URLSearchParams(ORIGIN);
  const [nearby, map] = await Promise.all([
    api.request("GET", `/api/v1/places/nearby?${query}`),
    api.request("GET", `/api/v1/map/public?${query}`),
  ]);
  const names = nearby.body.data.map((place) => place.name);
  assert.deepEqual(map.body.data.points.map((point) => point.name), names);
  return names;
};

test("an admin creates a place, which is public at once", async () => {
  const { status, body } = await send("POST", "", { ...NEW_PLACE, name: "  Water Point ", address: "Block 13" });
  assert.equal(status, 201);
  const { id, createdAt, updatedAt, ...rest } = body.data;
  assert.match(id, /^[a-f\d]{24}$/);
  assert.ok(Date.parse(createdAt) && Date.parse(updatedAt));
  assert.deepEqual(rest, { ...NEW_PLACE, address: "Block 13", isActive: true, isDemo: false });
  assert.deepEqual(await nearbyNames(), ["Water Point"]);
});

test("all four types can be created; an empty address means none", async () => {
  for (const [type, address] of [["WATER", ""], ["SHADE", null], ["GARBAGE_POINT", "  "], ["DUSTBIN", undefined]]) {
    const { status, body } = await send("POST", "", { ...NEW_PLACE, type, address });
    assert.equal(status, 201, type);
    assert.equal("address" in body.data, false);
  }
});

test("the list shows every place, newest first, with filter and pages", async () => {
  for (const [name, overrides] of [["a", {}], ["b", { type: "DUSTBIN" }], ["c", { isActive: false }]]) {
    await createPlace(0, { name, ...overrides });
  }
  const names = async (query) => {
    const { body } = await send("GET", query);
    return [body.data.map((place) => place.name), body.meta];
  };
  assert.deepEqual(await names(""), [["c", "b", "a"], { page: 1, limit: 20, hasMore: false }]);
  assert.deepEqual(await names("?type=WATER"), [["c", "a"], { page: 1, limit: 20, hasMore: false }]);
  assert.deepEqual(await names("?limit=2"), [["c", "b"], { page: 1, limit: 2, hasMore: true }]);
  assert.deepEqual(await names("?limit=2&page=2"), [["a"], { page: 2, limit: 2, hasMore: false }]);
  for (const query of ["?limit=51", "?page=0", "?type=TREE"]) assert.equal((await send("GET", query)).status, 400);
});

test("an update changes only the given fields, and is public at once", async () => {
  const place = await createPlace(0, { name: "Old", address: "Block 13" });
  const renamed = await send("PATCH", `/${place.id}`, { name: "New" });
  assert.equal(renamed.status, 200);
  assert.deepEqual([renamed.body.data.name, renamed.body.data.address], ["New", "Block 13"]);
  assert.deepEqual(await nearbyNames(), ["New"]);

  const cleared = await send("PATCH", `/${place.id}`, { address: null, isDemo: true });
  assert.deepEqual(["address" in cleared.body.data, cleared.body.data.isDemo], [false, true]);

  assert.equal((await send("PATCH", `/${place.id}`, { isActive: false })).body.data.isActive, false);
  assert.deepEqual(await nearbyNames(), []);

  await send("PATCH", `/${place.id}`, { isActive: true, location: { lng: 0, lat: 0 } });
  assert.deepEqual(await nearbyNames(), []);
});

test("a deleted place is gone everywhere, and deleting it again is 404", async () => {
  const place = await createPlace(0);
  assert.deepEqual((await send("DELETE", `/${place.id}`)).body, { success: true, data: null });
  assert.deepEqual(await nearbyNames(), []);
  assert.equal(await Place.countDocuments(), 0);
  assert.equal((await send("DELETE", `/${place.id}`)).status, 404);
});

test("unknown places are 404 and malformed ids 400", async () => {
  for (const [method, body] of [["PATCH", { name: "x" }], ["DELETE"]]) {
    const missing = await send(method, `/${MISSING_ID}`, body);
    assert.deepEqual([missing.status, missing.body.error.code], [404, "NOT_FOUND"]);
    assert.equal((await send(method, "/not-an-id", body)).status, 400);
  }
  assert.equal(await Place.countDocuments(), 0);
});

test("invalid data is refused on create and update, and nothing changes", async () => {
  const place = await createPlace(0, { name: "Untouched" });
  const invalid = [
    { name: " " },
    { name: "x".repeat(121) },
    { name: { $gt: "" } },
    { type: "TREE" },
    { address: "x".repeat(201) },
    { location: { lng: 181, lat: 0 } },
    { location: { lng: 67 } },
    { location: { lng: "67.11", lat: "24.93" } },
    { location: null },
    { isActive: "false" },
    { isDemo: null },
  ];
  for (const change of invalid) {
    for (const result of [await send("POST", "", { ...NEW_PLACE, ...change }), await send("PATCH", `/${place.id}`, change)]) {
      assert.deepEqual([result.status, result.body.error.code], [400, "VALIDATION_ERROR"], JSON.stringify(change));
    }
  }
  for (const field of Object.keys(NEW_PLACE)) {
    assert.equal((await send("POST", "", { ...NEW_PLACE, [field]: undefined })).status, 400, field);
  }
  const stored = await Place.find().lean();
  assert.deepEqual(stored.map((item) => [item.name, item.updatedAt]), [["Untouched", place.updatedAt]]);
});

test("ids, dates and operators cannot be written", async () => {
  const protectedFields = { _id: MISSING_ID, id: MISSING_ID, createdAt: "2000-01-01", ownerId: admin.id, $set: { name: "x" } };
  const created = await send("POST", "", { ...NEW_PLACE, ...protectedFields });
  assert.equal(created.status, 201);
  assert.notEqual(created.body.data.id, MISSING_ID);

  const onlyProtected = await send("PATCH", `/${created.body.data.id}`, protectedFields);
  assert.equal(onlyProtected.status, 400);
  const stored = await Place.findOne().lean();
  assert.equal(stored.name, "Water Point");
  assert.equal("ownerId" in stored, false);
  assert.ok(stored.createdAt > new Date("2020-01-01"));
});

test("parallel edits of different fields both survive, and an update never revives a deleted place", async () => {
  const place = await createPlace(0);
  await Promise.all([send("PATCH", `/${place.id}`, { name: "New" }), send("PATCH", `/${place.id}`, { address: "Block 1" })]);
  const stored = await Place.findById(place.id).lean();
  assert.deepEqual([stored.name, stored.address], ["New", "Block 1"]);

  const [updated, deleted] = await Promise.all([
    send("PATCH", `/${place.id}`, { name: "Late" }),
    send("DELETE", `/${place.id}`),
  ]);
  assert.equal(deleted.status, 200);
  assert.ok([200, 404].includes(updated.status));
  assert.equal(await Place.countDocuments(), 0);
});

test("every operation is for admins only", async () => {
  const place = await createPlace(0, { name: "Untouched" });
  const calls = [["GET", ""], ["POST", "", NEW_PLACE], ["PATCH", `/${place.id}`, { name: "x" }], ["DELETE", `/${place.id}`]];
  for (const [method, path, body] of calls) {
    assert.equal((await send(method, path, body, null)).status, 401, method);
  }
  for (const role of ["CITIZEN", "TEAM_HEAD", "SUPERVISOR"]) {
    const { token } = await createAccount({ role });
    for (const [method, path, body] of calls) {
      const result = await send(method, path, body, token);
      assert.deepEqual([result.status, result.body.error.code], [403, "FORBIDDEN"], `${role} ${method}`);
    }
  }
  assert.deepEqual((await Place.find().lean()).map((item) => item.name), ["Untouched"]);
});

test("a database failure is an error without details", async () => {
  mock.method(Place, "create", async () => {
    throw new Error("secret database detail");
  });
  const { status, body } = await send("POST", "", NEW_PLACE);
  assert.deepEqual([status, body.error.code], [500, "INTERNAL_ERROR"]);
  assert.equal(JSON.stringify(body).includes("secret"), false);
});
