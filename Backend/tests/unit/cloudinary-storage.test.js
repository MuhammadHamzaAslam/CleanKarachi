const assert = require("node:assert/strict");
const { afterEach, beforeEach, mock, test } = require("node:test");
const { PassThrough } = require("node:stream");

Object.assign(process.env, {
  MONGODB_URI: "mongodb://127.0.0.1:1/unused",
  JWT_ACCESS_SECRET: "test-access-secret",
  JWT_REFRESH_SECRET: "test-refresh-secret",
});

const { v2: cloudinary } = require("cloudinary");
const { storage } = require("../../src/adapters/storage");

const image = { publicId: "saaf-karachi/abc", buffer: Buffer.from("image-bytes") };

beforeEach(() => {
  Object.assign(process.env, {
    CLOUDINARY_CLOUD_NAME: "cloud",
    CLOUDINARY_API_KEY: "key",
    CLOUDINARY_API_SECRET: "secret",
  });
});
afterEach(() => mock.restoreAll());

const mockUpload = (error, response) => {
  const sent = { chunks: [] };
  mock.method(cloudinary.uploader, "upload_stream", (options, callback) => {
    sent.options = options;
    const stream = new PassThrough();
    stream.on("data", (chunk) => sent.chunks.push(chunk));
    stream.on("end", () => callback(error, response));
    return stream;
  });
  return sent;
};

test("uploads the bytes and returns only the storage reference", async () => {
  const sent = mockUpload(undefined, { public_id: image.publicId, secure_url: "https://cdn/x.jpg", etag: "x" });
  assert.deepEqual(await storage.uploadImage(image), { publicId: image.publicId, url: "https://cdn/x.jpg" });
  assert.equal(Buffer.concat(sent.chunks).toString(), "image-bytes");
  assert.equal(sent.options.public_id, image.publicId);
  assert.ok(sent.options.timeout > 0);
});

test("rejects on provider errors and incomplete responses", async () => {
  mockUpload({ http_code: 500, message: "provider down" });
  await assert.rejects(() => storage.uploadImage(image));
  mock.restoreAll();
  mockUpload(undefined, { public_id: image.publicId });
  await assert.rejects(() => storage.uploadImage(image), /incomplete/);
});

test("rejects without calling the provider when not configured", async () => {
  process.env.CLOUDINARY_API_SECRET = "";
  const upload = mock.method(cloudinary.uploader, "upload_stream", () => assert.fail("must not be called"));
  await assert.rejects(() => storage.uploadImage(image), /not configured/);
  assert.equal(upload.mock.callCount(), 0);
});

test("delete accepts ok and not found, and rejects anything else", async () => {
  let result = "ok";
  mock.method(cloudinary.uploader, "destroy", async () => ({ result }));
  await storage.deleteImage("a");
  result = "not found";
  await storage.deleteImage("a");
  result = "error";
  await assert.rejects(() => storage.deleteImage("a"));
});
