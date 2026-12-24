const { toLatLng } = require("../../common/validation/geo-point.schema");

// CG-10, used by both /heat and /places/nearby.
const toNearbyPlace = (place) => ({
  id: String(place._id),
  name: place.name,
  type: place.type,
  address: place.address,
  location: toLatLng(place.location),
  distanceM: Math.round(place.distanceM),
  isDemo: place.isDemo,
});

module.exports = { toNearbyPlace };
