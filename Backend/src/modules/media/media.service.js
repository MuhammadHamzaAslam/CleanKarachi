const { randomUUID } = require("node:crypto");
const { storage } = require("../../adapters/storage");
const { AppError } = require("../../common/errors/app-error");
const { httpLogger } = require("../../common/logger/http");
const { sanitizeImage } = require("./image.service");
const { Media } = require("./media.model");

const { logger } = httpLogger;

// Best effort: a failed cleanup is logged and never hides the original error.
const deleteFromStorage = async (publicId) => {
  try {
    await storage.deleteImage(publicId);
    return true;
  } catch (error) {
    logger.error({ publicId, httpCode: error?.http_code }, "Stored photo could not be deleted");
    return false;
  }
};

// Sanitizes and stores photos, and records them as unattached Media.
// Either every photo is stored or none is kept.
const storePhotos = async ({ ownerId, purpose, buffers }) => {
  const images = [];
  // One at a time, so a request holds at most one decoded bitmap.
  for (const buffer of buffers) {
    images.push({ publicId: `saaf-karachi/${randomUUID()}`, ...(await sanitizeImage(buffer)) });
  }

  try {
    const uploads = await Promise.allSettled(images.map((image) => storage.uploadImage(image)));
    const failure = uploads.find((upload) => upload.status === "rejected");
    if (failure) {
      logger.error({ httpCode: failure.reason?.http_code }, "Photo upload failed");
      throw new AppError(500, "INTERNAL_ERROR", "Photos could not be uploaded. Please try again");
    }

    return await Media.insertMany(
      images.map(({ publicId, mimeType, sizeBytes }, index) => ({
        ownerId,
        purpose,
        publicId,
        url: uploads[index].value.url,
        mimeType,
        sizeBytes,
      })),
    );
  } catch (error) {
    // Includes uploads that failed or timed out: the provider may still have them.
    await Promise.all(images.map((image) => deleteFromStorage(image.publicId)));
    throw error;
  }
};

// Links stored media to its request or job, inside the caller's transaction.
const attachMedia = async ({ mediaIds, ownerId, attachedTo }, session) => {
  const { matchedCount } = await Media.updateMany(
    { _id: { $in: mediaIds }, ownerId, attachedTo: null },
    { attachedTo },
    { session },
  );
  if (matchedCount !== mediaIds.length) {
    throw new Error("Some media could not be attached");
  }
};

// Removes stored media that never got attached. A record is deleted only once the
// file is gone, so what remains with attachedTo=null still points at a real orphan.
// Never throws, so the caller can report the original error.
const discardMedia = async (media) => {
  const results = await Promise.all(media.map((item) => deleteFromStorage(item.publicId)));
  const removedIds = media.filter((_item, index) => results[index]).map((item) => item._id);
  try {
    await Media.deleteMany({ _id: { $in: removedIds }, attachedTo: null });
  } catch (error) {
    logger.error({ errorName: error?.name }, "Unattached media records could not be removed");
  }
};

const includesMedia = (mediaIds, media) => {
  const ids = new Set(media.map((item) => String(item._id)));
  return mediaIds.some((id) => ids.has(String(id)));
};

// Returns a function that turns an ordered list of media ids into [{ url }].
const loadPhotos = async (mediaIds) => {
  const media = await Media.find({ _id: { $in: mediaIds } }, { url: 1 }).lean();
  const urls = new Map(media.map((item) => [String(item._id), item.url]));
  return (ids = []) =>
    ids.flatMap((id) => {
      const url = urls.get(String(id));
      return url ? [{ url }] : [];
    });
};

module.exports = { attachMedia, discardMedia, includesMedia, loadPhotos, storePhotos };
