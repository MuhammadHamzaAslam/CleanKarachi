const { v2: cloudinary } = require("cloudinary");
const { getEnv } = require("../../config/env");

const REQUEST_TIMEOUT_MS = 20 * 1000;

// Credentials are passed per call, so nothing is read or required at import time.
const getCredentials = () => {
  const env = getEnv();
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    throw new Error("Cloudinary is not configured");
  }
  return {
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  };
};

// The caller chooses publicId, so an upload that times out can still be deleted.
const uploadImage = async ({ publicId, buffer }) => {
  const options = {
    ...getCredentials(),
    public_id: publicId,
    resource_type: "image",
    overwrite: false,
    timeout: REQUEST_TIMEOUT_MS,
  };

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, response) =>
      error ? reject(error) : resolve(response),
    );
    stream.on("error", reject);
    stream.end(buffer);
  });

  if (!result?.public_id || !result.secure_url) {
    throw new Error("Cloudinary returned an incomplete upload response");
  }
  return { publicId: result.public_id, url: result.secure_url };
};

// Deleting an image that does not exist counts as success.
const deleteImage = async (publicId) => {
  const { result } = await cloudinary.uploader.destroy(publicId, {
    ...getCredentials(),
    resource_type: "image",
    invalidate: true,
    timeout: REQUEST_TIMEOUT_MS,
  });
  if (result !== "ok" && result !== "not found") {
    throw new Error("Cloudinary did not confirm the deletion");
  }
};

module.exports = { cloudinaryStorage: { uploadImage, deleteImage } };
