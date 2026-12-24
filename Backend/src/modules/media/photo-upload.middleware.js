const multer = require("multer");
const { AppError } = require("../../common/errors/app-error");
const { MAX_PHOTOS } = require("./media.constants");

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

const invalidPhotos = (message) =>
  new AppError(400, "VALIDATION_ERROR", "Request validation failed", [{ path: ["photos"], message, code: "custom" }]);

const parsePhotos = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: MAX_PHOTOS,
    fileSize: MAX_PHOTO_BYTES,
    fields: 20,
    fieldSize: 8 * 1024,
    fieldNameSize: 100,
  },
}).array("photos", MAX_PHOTOS);

const toUploadError = (error) => {
  if (error.code === "LIMIT_FILE_SIZE") {
    return new AppError(413, "FILE_TOO_LARGE", "Each photo must be 5 MB or smaller");
  }
  if (error.code === "LIMIT_FILE_COUNT" || error.code === "LIMIT_UNEXPECTED_FILE") {
    return invalidPhotos(`Send 1 to ${MAX_PHOTOS} images in the photos field`);
  }
  // Files are kept in memory, so any other failure is a malformed multipart body.
  return new AppError(400, "VALIDATION_ERROR", "Request body is malformed");
};

// Reads `photos` (1 to 3 images) from a multipart body into req.files.
const requirePhotos = (req, res, next) => {
  parsePhotos(req, res, (error) => {
    if (error) {
      next(toUploadError(error));
      return;
    }
    if (!req.files?.length) {
      next(invalidPhotos("At least one photo is required"));
      return;
    }
    next();
  });
};

module.exports = { MAX_PHOTO_BYTES, requirePhotos };
