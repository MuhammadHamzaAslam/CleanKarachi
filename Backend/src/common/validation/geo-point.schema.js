const mongoose = require("mongoose");

const isLngLat = (value) =>
  Array.isArray(value) &&
  value.length === 2 &&
  value.every(Number.isFinite) &&
  Math.abs(value[0]) <= 180 &&
  Math.abs(value[1]) <= 90;

// GeoJSON Point; coordinates are always [longitude, latitude].
const geoPointSchema = new mongoose.Schema(
  {
    type: { type: String, required: true, enum: ["Point"], default: "Point" },
    coordinates: {
      type: [Number],
      required: true,
      validate: { validator: isLngLat, message: "coordinates must be [longitude, latitude]" },
    },
  },
  { _id: false },
);

const toGeoPoint = ({ lat, lng }) => ({ type: "Point", coordinates: [lng, lat] });
const toLatLng = ({ coordinates: [lng, lat] }) => ({ lng, lat });

module.exports = { geoPointSchema, toGeoPoint, toLatLng };
