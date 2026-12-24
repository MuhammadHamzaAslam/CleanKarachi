const assert = require("node:assert/strict");
const { after, afterEach, before, beforeEach, mock, test } = require("node:test");
const { Types } = require("mongoose");
const { createImage } = require("../support/images");
const { startTestDatabase } = require("../support/test-database");

let database;
let storage;
let storePhotos;
let Media;
let jpeg;
let uploaded;
let deleted;

before(async () => {
  database = await startTestDatabase();
  ({ storage } = require("../../src/adapters/storage"));
  ({ storePhotos } = require("../../src/modules/media/media.service"));
  ({ Media } = require("../../src/modules/media/media.model"));
  jpeg = await createImage("jpeg");
});

after(() => database?.stop());

beforeEach(async () => {
  await Media.deleteMany({});
  uploaded = [];
  deleted = [];
  mock.method(storage, "uploadImage", async ({ publicId }) => {
    uploaded.push(publicId);
    return { publicId, url: `https://cdn.test/${publicId}` };
  });
  mock.method(storage, "deleteImage", async (publicId) => {
    deleted.push(publicId);
  });
});

afterEach(() => mock.restoreAll());

const store = (buffers) => storePhotos({ ownerId: new Types.ObjectId(), purpose: "REPORT", buffers });

test("stores photos in order as unattached media", async () => {
  const media = await store([jpeg, await createImage("png")]);
  assert.deepEqual(media.map((item) => item.publicId), uploaded);
  assert.deepEqual(media.map((item) => item.mimeType), ["image/jpeg", "image/png"]);
  assert.equal(await Media.countDocuments({ attachedTo: null }), 2);
  assert.deepEqual(deleted, []);
});

test("one bad photo stops everything before any upload", async () => {
  await assert.rejects(() => store([jpeg, Buffer.from("not an image")]), { statusCode: 415 });
  assert.deepEqual(uploaded, []);
  assert.equal(await Media.countDocuments(), 0);
});

test("a partial provider failure removes every photo and hides provider details", async () => {
  let calls = 0;
  mock.method(storage, "uploadImage", async ({ publicId }) => {
    uploaded.push(publicId);
    calls += 1;
    if (calls === 2) throw Object.assign(new Error("secret provider detail"), { http_code: 500 });
    return { publicId, url: "https://cdn.test/x" };
  });

  await assert.rejects(
    () => store([jpeg, jpeg, jpeg]),
    (error) => error.code === "INTERNAL_ERROR" && !error.message.includes("secret"),
  );
  assert.deepEqual(deleted.sort(), uploaded.sort());
  assert.equal(deleted.length, 3);
  assert.equal(await Media.countDocuments(), 0);
});

test("a database failure after upload removes the stored photos", async () => {
  mock.method(Media, "insertMany", async () => {
    throw new Error("database down");
  });
  await assert.rejects(() => store([jpeg]), /database down/);
  assert.deepEqual(deleted, uploaded);
});

test("a failed cleanup does not replace the original error", async () => {
  mock.method(storage, "uploadImage", async () => {
    throw new Error("down");
  });
  mock.method(storage, "deleteImage", async () => {
    throw new Error("also down");
  });
  await assert.rejects(() => store([jpeg]), { code: "INTERNAL_ERROR" });
});
