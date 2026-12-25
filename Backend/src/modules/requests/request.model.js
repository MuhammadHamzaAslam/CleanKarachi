const mongoose = require("mongoose");
const { geoPointSchema } = require("../../common/validation/geo-point.schema");
const { MAX_PHOTOS } = require("../media/media.constants");
const { CATEGORIES, MAX_DESCRIPTION_LENGTH, REQUEST_STATUSES, REQUEST_TYPES } = require("./request.constants");

const { ObjectId } = mongoose.Schema.Types;

// The AI suggestion the citizen sent along (CG-12). Shown to them, never acted on.
const recyclableSchema = new mongoose.Schema(
  { name: String, material: String, recyclable: Boolean, tip: String },
  { _id: false },
);

const requestSchema = new mongoose.Schema(
  {
    citizenId: { type: ObjectId, ref: "User", required: true },
    type: { type: String, required: true, enum: Object.values(REQUEST_TYPES) },
    category: { type: String, required: true, enum: Object.values(CATEGORIES) },
    description: { type: String, required: true, trim: true, maxlength: MAX_DESCRIPTION_LENGTH },
    location: { type: geoPointSchema, required: true },
    address: { type: String, trim: true },
    mediaIds: {
      type: [{ type: ObjectId, ref: "Media" }],
      validate: { validator: (ids) => ids.length <= MAX_PHOTOS, message: `At most ${MAX_PHOTOS} photos` },
    },
    status: {
      type: String,
      required: true,
      enum: Object.values(REQUEST_STATUSES),
      default: REQUEST_STATUSES.SUBMITTED,
    },
    jobId: { type: ObjectId, ref: "Job" },
    rejectionReason: {
      type: String,
      trim: true,
      required: [
        function isRejected() {
          return this.status === REQUEST_STATUSES.REJECTED;
        },
        "rejectionReason is required when a request is rejected",
      ],
    },
    recyclables: { type: [recyclableSchema], default: [] },
    clientRequestId: { type: String },
  },
  { timestamps: true },
);

requestSchema.index({ citizenId: 1, createdAt: -1 });
requestSchema.index(
  { citizenId: 1, clientRequestId: 1 },
  { unique: true, partialFilterExpression: { clientRequestId: { $type: "string" } } },
);
requestSchema.index({ location: "2dsphere" });

const Request = mongoose.model("Request", requestSchema);

module.exports = { Request };
