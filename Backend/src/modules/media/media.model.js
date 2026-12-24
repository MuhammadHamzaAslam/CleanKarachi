const mongoose = require("mongoose");
const { IMAGE_MIME_TYPES, MEDIA_PURPOSES } = require("./media.constants");

const { ObjectId } = mongoose.Schema.Types;

const mediaSchema = new mongoose.Schema(
  {
    ownerId: { type: ObjectId, ref: "User", required: true },
    publicId: { type: String, required: true },
    url: { type: String, required: true },
    mimeType: { type: String, required: true, enum: IMAGE_MIME_TYPES },
    sizeBytes: { type: Number, required: true, min: 1 },
    purpose: { type: String, required: true, enum: Object.values(MEDIA_PURPOSES) },
    // Request id for REPORT, job id for BEFORE and AFTER. Null means orphaned.
    attachedTo: { type: ObjectId, default: null },
  },
  { timestamps: true },
);

const Media = mongoose.model("Media", mediaSchema);

module.exports = { Media };
