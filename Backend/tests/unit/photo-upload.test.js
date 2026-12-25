const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const express = require("express");
const { errorHandler } = require("../../src/common/middleware/error-handler");
const { MAX_FIELD_BYTES, MAX_PHOTO_BYTES, requireOnePhoto, requirePhotos } = require("../../src/modules/media/photo-upload.middleware");

let server;
let url;

before(async () => {
  const app = express();
  app.post("/", requirePhotos, (req, res) => res.json({ count: req.files.length, body: req.body }));
  app.post("/one", requireOnePhoto, (req, res) => res.json({ count: req.files.length }));
  app.use(errorHandler);
  server = await new Promise((resolve) => {
    const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
  });
  url = `http://127.0.0.1:${server.address().port}/`;
});

after(() => new Promise((resolve) => server.close(resolve)));

const send = async (sizes, field = "photos", fields = {}, path = "") => {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) form.append(key, value);
  for (const size of sizes) form.append(field, new Blob([Buffer.alloc(size)]), "photo.jpg");
  const response = await fetch(`${url}${path}`, { method: "POST", body: form });
  return { status: response.status, body: await response.json() };
};

test("accepts 1 to 3 photos up to exactly 5 MB", async () => {
  assert.deepEqual((await send([1], "photos", { lat: "24.9" })).body, { count: 1, body: { lat: "24.9" } });
  assert.equal((await send([1, 1, MAX_PHOTO_BYTES])).body.count, 3);
});

test("rejects missing, extra and misnamed photos with 400", async () => {
  for (const result of [await send([]), await send([1, 1, 1, 1]), await send([1], "avatar")]) {
    assert.equal(result.status, 400);
    assert.equal(result.body.error.code, "VALIDATION_ERROR");
    assert.deepEqual(result.body.error.details[0].path, ["photos"]);
  }
});

test("rejects a photo over 5 MB with 413", async () => {
  const result = await send([MAX_PHOTO_BYTES + 1]);
  assert.equal(result.status, 413);
  assert.equal(result.body.error.code, "FILE_TOO_LARGE");
});

test("rejects malformed multipart and non-multipart bodies with 400", async () => {
  for (const [contentType, body] of [
    ["multipart/form-data; boundary=x", "--x\r\nbroken"],
    ["multipart/form-data", "no boundary"],
    ["text/plain", "hello"],
  ]) {
    const response = await fetch(url, { method: "POST", headers: { "content-type": contentType }, body });
    assert.equal(response.status, 400, contentType);
    assert.equal((await response.json()).error.code, "VALIDATION_ERROR");
  }
});

test("rejects oversized text fields", async () => {
  assert.equal((await send([1], "photos", { description: "x".repeat(MAX_FIELD_BYTES + 1) })).status, 400);
});

test("a single-photo route takes exactly one file, in its own field", async () => {
  assert.deepEqual((await send([1], "photo", {}, "one")).body, { count: 1 });
  for (const result of [
    await send([], "photo", {}, "one"),
    await send([1, 1], "photo", {}, "one"),
    await send([1], "photos", {}, "one"),
  ]) {
    assert.equal(result.status, 400);
    assert.deepEqual(result.body.error.details[0].path, ["photo"]);
  }
});
