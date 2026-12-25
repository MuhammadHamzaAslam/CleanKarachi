const multer = require("multer");
const { AppError } = require("../../common/errors/app-error");
const { MAX_PHOTOS } = require("./media.constants");

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
// Fits the largest valid field: 20 recyclables as JSON.
const MAX_FIELD_BYTES = 32 * 1024;

// Reads 1 to `max` images from one multipart field into req.files.
const createPhotoUpload = (field, max) => {
  const allowed = max === 1 ? "one image" : `1 to ${max} images`;

  const invalidPhotos = (message) =>
    new AppError(400, "VALIDATION_ERROR", "Request validation failed", [{ path: [field], message, code: "custom" }]);

  const parsePhotos = multer({
    storage: multer.memoryStorage(),
    limits: {
      files: max,
      fileSize: MAX_PHOTO_BYTES,
      fields: 20,
      fieldSize: MAX_FIELD_BYTES,
      fieldNameSize: 100,
    },
  }).array(field, max);

  const toUploadError = (error) => {
    if (error.code === "LIMIT_FILE_SIZE") {
      return new AppError(413, "FILE_TOO_LARGE", "Each photo must be 5 MB or smaller");
    }
    if (error.code === "LIMIT_FILE_COUNT" || error.code === "LIMIT_UNEXPECTED_FILE") {
      return invalidPhotos(`Send ${allowed} in the ${field} field`);
    }
    // Files are kept in memory, so any other failure is a malformed multipart body.
    return new AppError(400, "VALIDATION_ERROR", "Request body is malformed");
  };

  return (req, res, next) => {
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
};

const requirePhotos = createPhotoUpload("photos", MAX_PHOTOS);
const requireOnePhoto = createPhotoUpload("photo", 1);

module.exports = { MAX_FIELD_BYTES, MAX_PHOTO_BYTES, requireOnePhoto, requirePhotos };
