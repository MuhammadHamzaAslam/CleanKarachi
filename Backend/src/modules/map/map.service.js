const { listPublicJobs } = require("../jobs/job-query.service");
const { listNearbyPlaces } = require("../places/place.service");
const { toJobPoint, toPlacePoint } = require("./map.serializer");

// CG-14 has no pagination, so each layer is cut off: the nearest ones win.
const MAX_POINTS_PER_LAYER = 100;

const getPublicMap = async (position) => {
  const query = { ...position, page: 1, limit: MAX_POINTS_PER_LAYER };
  const [jobs, places] = await Promise.all([listPublicJobs(query), listNearbyPlaces(query)]);
  return { points: [...jobs.map(toJobPoint), ...places.data.map(toPlacePoint)] };
};

module.exports = { MAX_POINTS_PER_LAYER, getPublicMap };
