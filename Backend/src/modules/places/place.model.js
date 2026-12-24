const mongoose = require("mongoose");
const { geoPointSchema } = require("../../common/validation/geo-point.schema");
const { PLACE_TYPES } = require("./place.constants");

const placeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, trim: true },
    type: { type: String, required: true, enum: Object.values(PLACE_TYPES) },
    location: { type: geoPointSchema, required: true },
    isActive: { type: Boolean, required: true, default: true },
    // Marks sample data, so the app never presents it as a real facility.
    isDemo: { type: Boolean, required: true, default: false },
  },
  { timestamps: true },
);

placeSchema.index({ location: "2dsphere" });

const Place = mongoose.model("Place", placeSchema);

module.exports = { Place };
