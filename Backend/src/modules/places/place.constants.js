const PLACE_TYPES = Object.freeze({
  WATER: "WATER",
  SHADE: "SHADE",
  GARBAGE_POINT: "GARBAGE_POINT",
  DUSTBIN: "DUSTBIN",
});

// Shown with the heat warning. Garbage points and dustbins belong to the P2 map.
const HEAT_RELIEF_TYPES = Object.freeze([PLACE_TYPES.WATER, PLACE_TYPES.SHADE]);

module.exports = { HEAT_RELIEF_TYPES, PLACE_TYPES };
