const sharp = require("sharp");
const { AppError } = require("../../common/errors/app-error");

// Stops small files that decompress into enormous bitmaps.
const MAX_PIXELS = 64_000_000;

const startsWith = (buffer, bytes, offset = 0) =>
  buffer.subarray(offset, offset + bytes.length).equals(Buffer.from(bytes));

// Decided from the content; the client's file name and MIME type are ignored.
const detectFormat = (buffer) => {
  if (startsWith(buffer, [0xff, 0xd8, 0xff])) return "jpeg";
  if (startsWith(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (startsWith(buffer, Buffer.from("RIFF")) && startsWith(buffer, Buffer.from("WEBP"), 8)) return "webp";
  return null;
};

const unsupportedImage = () =>
  new AppError(415, "UNSUPPORTED_MEDIA", "Photos must be valid JPEG, PNG or WebP images");

// Decodes and re-encodes the image. This proves it is a real image and drops all
// metadata (EXIF, GPS); autoOrient keeps the picture upright without the EXIF tag.
const sanitizeImage = async (buffer) => {
  const format = detectFormat(buffer);
  if (!format) {
    throw unsupportedImage();
  }

  try {
    const output = await sharp(buffer, { limitInputPixels: MAX_PIXELS, failOn: "error" })
      .autoOrient()
      .toFormat(format)
      .toBuffer();
    return { buffer: output, mimeType: `image/${format}`, sizeBytes: output.length };
  } catch {
    throw unsupportedImage();
  }
};

module.exports = { sanitizeImage };
