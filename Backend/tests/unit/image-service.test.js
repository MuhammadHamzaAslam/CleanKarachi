const assert = require("node:assert/strict");
const test = require("node:test");
const sharp = require("sharp");
const { sanitizeImage } = require("../../src/modules/media/image.service");
const { createImage, createPhoneJpeg } = require("../support/images");

const unsupported = { statusCode: 415, code: "UNSUPPORTED_MEDIA" };

test("accepts JPEG, PNG and WebP and reports verified metadata", async () => {
  for (const format of ["jpeg", "png", "webp"]) {
    const result = await sanitizeImage(await createImage(format));
    assert.equal(result.mimeType, `image/${format}`);
    assert.equal(result.sizeBytes, result.buffer.length);
    assert.equal((await sharp(result.buffer).metadata()).format, format);
  }
});

test("strips EXIF and GPS and keeps the photo upright", async () => {
  const input = await createPhoneJpeg();
  const before = await sharp(input).metadata();
  assert.ok(before.exif && input.includes("SecretPhone"));
  assert.equal(before.orientation, 6);

  const { buffer } = await sanitizeImage(input);
  const metadata = await sharp(buffer).metadata();
  assert.equal(metadata.exif, undefined);
  assert.equal(metadata.orientation, undefined);
  assert.equal(buffer.includes("SecretPhone"), false);
  assert.deepEqual([metadata.width, metadata.height], [20, 40]);
});

test("rejects other formats, disguised files and corrupt images", async () => {
  const jpeg = await createImage("jpeg");
  for (const buffer of [
    Buffer.alloc(0),
    Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>"),
    await createImage("gif"),
    Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.from("<script>alert(1)</script>")]),
    jpeg.subarray(0, 30),
  ]) {
    await assert.rejects(() => sanitizeImage(buffer), unsupported);
  }
});

test("rejects images with too many pixels", async () => {
  const bomb = await createImage("png", { width: 9000, height: 8000 });
  assert.ok(bomb.length < 5 * 1024 * 1024);
  await assert.rejects(() => sanitizeImage(bomb), unsupported);
});
