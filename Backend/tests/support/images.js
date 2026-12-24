const sharp = require("sharp");

const createImage = (format = "jpeg", { width = 40, height = 20 } = {}) =>
  sharp({ create: { width, height, channels: 3, background: "#3a7" } })
    .toFormat(format)
    .toBuffer();

// A JPEG with GPS EXIF data, stored rotated by 90 degrees like a phone photo.
const createPhoneJpeg = () =>
  sharp({ create: { width: 40, height: 20, channels: 3, background: "#3a7" } })
    .withExif({ IFD0: { Make: "SecretPhone" }, IFD3: { GPSLatitudeRef: "N", GPSLatitude: "24/1 51/1 0/1" } })
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toBuffer();

module.exports = { createImage, createPhoneJpeg };
