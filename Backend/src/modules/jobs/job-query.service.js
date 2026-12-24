const { toGeoPoint } = require("../../common/validation/geo-point.schema");
const { toPage, toSkip } = require("../../common/validation/pagination.schemas");
const { getPublicReports } = require("../requests/request-lookup.service");
const { Job } = require("./job.model");
const { availableJobsFilter } = require("./job.rules");
const { toJobSummary } = require("./job.serializer");

const listNearbyJobs = async ({ viewerId, query }) => {
  const now = new Date();
  const found = await Job.aggregate([
    {
      $geoNear: {
        near: toGeoPoint(query),
        key: "location",
        distanceField: "distanceM",
        maxDistance: query.radiusM,
        spherical: true,
        query: availableJobsFilter(now),
      },
    },
    // Equal distances need a tie-break, or pages could repeat items.
    { $sort: { distanceM: 1, _id: 1 } },
    { $skip: toSkip(query) },
    { $limit: query.limit + 1 },
  ]);
  const { items, meta } = toPage(found, query);

  // A job shows the details of its first linked request.
  const reports = await getPublicReports(items.flatMap((job) => job.requestIds.slice(0, 1)));
  return {
    data: items.map((job) =>
      toJobSummary(job, { report: reports.get(String(job.requestIds[0])), viewerId, now }),
    ),
    meta,
  };
};

module.exports = { listNearbyJobs };
