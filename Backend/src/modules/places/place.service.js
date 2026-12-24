const { findNearby } = require("../../database/nearby");
const { HEAT_RELIEF_TYPES } = require("./place.constants");
const { Place } = require("./place.model");
const { toNearbyPlace } = require("./place.serializer");

// Active water and shade points, nearest first; `type` narrows it to one kind.
const listNearbyPlaces = async ({ type, ...query }) => {
  const filter = { isActive: true, type: type ?? { $in: HEAT_RELIEF_TYPES } };
  const { items, meta } = await findNearby(Place, { filter, query });
  return { data: items.map(toNearbyPlace), meta };
};

module.exports = { listNearbyPlaces };
