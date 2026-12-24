const assert = require("node:assert/strict");
const { execFile } = require("node:child_process");
const path = require("node:path");
const { after, before, beforeEach, test } = require("node:test");
const { startTestDatabase } = require("../support/test-database");

const BACKEND = path.join(__dirname, "../..");
let database;
let Place;
let insertMissingPlaces;
let demoPlaces;

before(async () => {
  database = await startTestDatabase();
  ({ Place } = require("../../src/modules/places/place.model"));
  ({ insertMissingPlaces } = require("../../src/modules/places/place-seed.service"));
  ({ demoPlaces } = require("../../src/scripts/demo-places"));
});

after(() => database?.stop());
beforeEach(() => Place.deleteMany({}));

// Runs the real command as a separate process.
const seed = (env = {}) =>
  new Promise((resolve) => {
    execFile(
      process.execPath,
      ["src/scripts/seed.js"],
      { cwd: BACKEND, env: { ...process.env, NODE_ENV: "development", DEMO_MODE: "true", ...env } },
      (error, stdout, stderr) => resolve({ code: error?.code ?? 0, output: stdout + stderr }),
    );
  });

test("running the command twice adds the places once", async () => {
  const first = await seed();
  const second = await seed();
  assert.deepEqual([first.code, second.code], [0, 0], first.output + second.output);
  assert.match(first.output, new RegExp(`${demoPlaces.length} added, 0 already there`));
  assert.match(second.output, new RegExp(`0 added, ${demoPlaces.length} already there`));
  assert.equal(await Place.countDocuments(), demoPlaces.length);
});

test("the command refuses production and writes nothing", async () => {
  for (const env of [{ NODE_ENV: "production" }, { DEMO_MODE: "false" }]) {
    const result = await seed(env);
    assert.equal(result.code, 1);
    assert.match(result.output, /Seed failed/);
  }
  assert.equal(await Place.countDocuments(), 0);
});

test("existing places, edited or not demo, are never changed", async () => {
  const real = await Place.create({ name: "Real", type: "WATER", location: demoPlaces[0].location });
  await insertMissingPlaces(demoPlaces);
  await Place.updateOne({ _id: demoPlaces[0]._id }, { isActive: false, name: "Edited" });
  await insertMissingPlaces(demoPlaces);
  const edited = await Place.findById(demoPlaces[0]._id).lean();
  assert.deepEqual([edited.name, edited.isActive], ["Edited", false]);
  assert.equal((await Place.findById(real.id)).name, "Real");
  assert.equal(await Place.countDocuments(), demoPlaces.length + 1);
});

test("an interrupted seed is completed by the next run", async () => {
  await insertMissingPlaces(demoPlaces.slice(0, 7));
  assert.deepEqual(await insertMissingPlaces(demoPlaces), { inserted: demoPlaces.length - 7, existing: 7 });
});

test("parallel seeds still create one copy", async () => {
  const results = await Promise.all(Array.from({ length: 6 }, () => insertMissingPlaces(demoPlaces)));
  assert.equal(results.reduce((sum, result) => sum + result.inserted, 0), demoPlaces.length);
  assert.equal(await Place.countDocuments(), demoPlaces.length);
});

test("invalid seed data stops before any write", async () => {
  await assert.rejects(() => insertMissingPlaces([demoPlaces[0], { ...demoPlaces[1], type: "PARK" }]));
  assert.equal(await Place.countDocuments(), 0);
});
