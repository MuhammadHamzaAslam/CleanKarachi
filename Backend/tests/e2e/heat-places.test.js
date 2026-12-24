const assert = require("node:assert/strict");
const { execFile } = require("node:child_process");
const { after, before, beforeEach, test } = require("node:test");
const { BACKEND, createEnv, startDatabase, startServer } = require("../support/server-process");

const GULSHAN = { lat: 24.93, lng: 67.11 };
const DANGER_ADVICE = ["Paani piyen", "Dhoop se bachein"];
let database;
let server;

// Runs the documented command against the same database as the server.
const seed = (overrides) =>
  new Promise((resolve) => {
    execFile(
      process.execPath,
      ["src/scripts/seed.js"],
      { cwd: BACKEND, env: createEnv(database.uri, { DEMO_MODE: "true", ...overrides }) },
      (error, stdout, stderr) => resolve({ code: error?.code ?? 0, output: stdout + stderr }),
    );
  });

const get = (path, params, options) =>
  server.request("GET", `/api/v1${path}?${new URLSearchParams(params)}`, options);
const heat = (params = {}) => get("/heat", { ...GULSHAN, ...params });
const places = (params = {}) => get("/places/nearby", { ...GULSHAN, ...params });
const summary = ({ body }) => [body.data.level, body.data.feelsLikeC, body.data.simulated];
// Each area has its own cache entry, so tests do not see each other's weather.
let nextArea = 0;
const newArea = () => ({ lat: 24.8 + (nextArea += 1) / 50, lng: 67.3 });

before(async () => {
  database = await startDatabase();
  server = await startServer(database.uri);
});

after(async () => {
  await server?.stop();
  await database?.stop();
});

beforeEach(() => server.providers({ weather: { feelsLikeC: 30 } }));

test("seeded places reach a guest, nearest first and marked as demo", async () => {
  assert.deepEqual((await places()).body.data, []);
  assert.equal((await seed()).code, 0);
  assert.equal((await seed()).code, 0);
  assert.equal(await database.collection("places").countDocuments(), 20);

  const { status, body } = await places();
  assert.equal(status, 200);
  assert.equal(body.data.length, 4);
  const distances = body.data.map((place) => place.distanceM);
  assert.deepEqual(distances, [...distances].sort((a, b) => a - b));
  assert.ok(distances.at(-1) <= 2000);
  assert.ok(body.data.every((place) => place.isDemo && place.name.startsWith("Demo ")));
  assert.deepEqual(Object.keys(body.data[0]).sort(), [
    "address", "distanceM", "id", "isDemo", "location", "name", "type",
  ]);

  const water = (await places({ type: "WATER" })).body.data;
  assert.deepEqual(water.map((place) => place.type), ["WATER", "WATER"]);
  assert.ok((await places({ radiusM: 10_000 })).body.data.length > 4);
  assert.deepEqual((await heat()).body.data.places, body.data);
});

test("the seed refuses production", async () => {
  await database.collection("places").deleteOne({ name: "Demo Water Point 1, Korangi" });
  assert.equal((await seed({ NODE_ENV: "production" })).code, 1);
  assert.equal(await database.collection("places").countDocuments(), 19);
});

test("live temperatures become the right level and advice", async () => {
  for (const [feelsLikeC, level, advice] of [
    [37.9, "NORMAL", []],
    [38, "CAUTION", DANGER_ADVICE],
    [41.9, "CAUTION", DANGER_ADVICE],
    [42, "DANGER", DANGER_ADVICE],
  ]) {
    await server.providers({ weather: { feelsLikeC } });
    const result = await heat(newArea());
    assert.deepEqual(summary(result), [level, feelsLikeC, false]);
    assert.deepEqual(result.body.data.advice, advice);
  }
});

test("one provider call serves an area for a while", async () => {
  const area = newArea();
  const { weatherCalls } = await server.providers();
  await Promise.all([heat(area), heat(area), heat({ lat: area.lat + 0.001, lng: area.lng })]);
  await heat(area);
  assert.equal((await server.providers()).weatherCalls, weatherCalls + 1);
});

test("every kind of provider failure gives UNKNOWN with places, then recovers", async () => {
  // Three neighbouring cache cells near the Saddar places.
  for (const [mode, lat] of [["unreachable", 24.85], ["error", 24.86], ["malformed", 24.87]]) {
    const cell = { lat, lng: 67.01 };
    await server.providers({ weather: { mode } });
    const failed = await heat(cell);
    assert.equal(failed.status, 200, mode);
    assert.deepEqual(summary(failed), ["UNKNOWN", null, false], mode);
    assert.deepEqual(failed.body.data.advice, ["Paani piyen"]);
    assert.ok(failed.body.data.places.length > 0, mode);

    await server.providers({ weather: { feelsLikeC: 39 } });
    assert.deepEqual(summary(await heat(cell)), ["CAUTION", 39, false], mode);
  }
  assert.equal(server.getOutput().includes("secret weather detail"), false);
});

test("a silent provider is given up after five seconds", async () => {
  await server.providers({ weather: { mode: "hang" } });
  const started = Date.now();
  const result = await heat(newArea());
  const elapsed = Date.now() - started;
  assert.deepEqual(summary(result), ["UNKNOWN", null, false]);
  assert.ok(elapsed >= 4900 && elapsed < 8000, `${elapsed} ms`);
});

test("bad input is refused before the provider is asked", async () => {
  const { weatherCalls } = await server.providers();
  for (const result of [
    await heat({ lat: "91" }),
    await heat({ lng: "" }),
    await heat({ simulate: "UNKNOWN" }),
    await places({ radiusM: "10001" }),
    await places({ type: "DUSTBIN" }),
    await places({ limit: "51" }),
  ]) {
    assert.deepEqual([result.status, result.body.error.code], [400, "VALIDATION_ERROR"]);
  }
  assert.equal((await server.providers()).weatherCalls, weatherCalls);
});

test("simulation follows the server's DEMO_MODE, not the client", async () => {
  await server.providers({ weather: { feelsLikeC: 25 } });
  const area = newArea();
  const ignored = await get("/heat", { ...area, simulate: "DANGER", DEMO_MODE: "true" });
  assert.deepEqual(summary(ignored), ["NORMAL", 25, false]);

  const demoServer = await startServer(database.uri, { DEMO_MODE: "true" });
  try {
    const query = new URLSearchParams({ ...GULSHAN, simulate: "DANGER" });
    const simulated = await demoServer.request("GET", `/api/v1/heat?${query}`);
    assert.deepEqual(summary(simulated), ["DANGER", 43, true]);
    assert.equal(simulated.body.data.places.length, 4);
    assert.equal((await demoServer.providers()).weatherCalls, 0);
  } finally {
    await demoServer.stop();
  }
});
