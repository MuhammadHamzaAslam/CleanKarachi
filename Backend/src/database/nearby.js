const { toGeoPoint } = require("../common/validation/geo-point.schema");
const { toPage, toSkip } = require("../common/validation/pagination.schemas");

// One page of documents around a point, nearest first, each with `distanceM`.
// Uses the model's 2dsphere index on `location`.
const findNearby = async (Model, { filter, query }) => {
  const found = await Model.aggregate([
    {
      $geoNear: {
        near: toGeoPoint(query),
        key: "location",
        distanceField: "distanceM",
        maxDistance: query.radiusM,
        spherical: true,
        query: filter,
      },
    },
    // Equal distances need a tie-break, or pages could repeat items.
    { $sort: { distanceM: 1, _id: 1 } },
    { $skip: toSkip(query) },
    { $limit: query.limit + 1 },
  ]);
  return toPage(found, query);
};

module.exports = { findNearby };
