const { cloudinaryStorage } = require("./cloudinary.storage");

// Contract: uploadImage({ publicId, buffer }) -> { publicId, url }; deleteImage(publicId).
module.exports = { storage: cloudinaryStorage };
