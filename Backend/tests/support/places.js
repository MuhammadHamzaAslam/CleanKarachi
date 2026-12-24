const METERS_PER_DEGREE = 111_195;
const ORIGIN = { lat: 24.93, lng: 67.11 };

// Creates a place the given number of meters north of ORIGIN.
const createPlace = (meters, overrides = {}) => {
  const { Place } = require("../../src/modules/places/place.model");
  return Place.create({
    name: `Place at ${meters}`,
    type: "WATER",
    location: { type: "Point", coordinates: [ORIGIN.lng, ORIGIN.lat + meters / METERS_PER_DEGREE] },
    ...overrides,
  });
};

module.exports = { ORIGIN, createPlace };
