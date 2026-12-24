const { AppError } = require("../../common/errors/app-error");
const { toGeoPoint } = require("../../common/validation/geo-point.schema");
const { toPage, toSkip } = require("../../common/validation/pagination.schemas");
const { loadPhotos } = require("../media/media.service");
const { getPublicReports } = require("../requests/request-lookup.service");
const { JOB_STATUSES } = require("./job.constants");
const { Job } = require("./job.model");
const { availableJobsFilter, claimedJobsFilter, visibleJobsFilter } = require("./job.rules");
const { toJobSummary } = require("./job.serializer");

// A job shows the details of its first linked request.
const summarizeJobs = async (jobs, { viewerId, now }) => {
  const [reports, photosOf] = await Promise.all([
    getPublicReports(jobs.flatMap((job) => job.requestIds.slice(0, 1))),
    loadPhotos(jobs.flatMap((job) => job.afterMediaIds)),
  ]);
  return jobs.map((job) =>
    toJobSummary(job, {
      report: reports.get(String(job.requestIds[0])),
      afterPhotos: photosOf(job.afterMediaIds),
      viewerId,
      now,
    }),
  );
};

const getJobSummary = async (job, viewerId) => {
  const [summary] = await summarizeJobs([job], { viewerId, now: new Date() });
  return summary;
};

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

  return { data: await summarizeJobs(items, { viewerId, now }), meta };
};

// CG-11, latest first.
const listClaimedJobs = async ({ viewerId, query }) => {
  const now = new Date();
  const dateField = query.status === JOB_STATUSES.DONE ? "completedAt" : "claimedAt";
  const found = await Job.find(claimedJobsFilter({ volunteerId: viewerId, status: query.status, now }))
    .sort({ [dateField]: -1, _id: -1 })
    .skip(toSkip(query))
    .limit(query.limit + 1)
    .lean();
  const { items, meta } = toPage(found, query);
  return { data: await summarizeJobs(items, { viewerId, now }), meta };
};

// Visibility is part of the query, so a hidden job looks like a missing one.
const getVisibleJob = async ({ viewerId, jobId }) => {
  const job = await Job.findOne({ _id: jobId, ...visibleJobsFilter({ viewerId, now: new Date() }) }).lean();
  if (!job) {
    throw new AppError(404, "NOT_FOUND", "Job not found");
  }
  return getJobSummary(job, viewerId);
};

module.exports = { getJobSummary, getVisibleJob, listClaimedJobs, listNearbyJobs };
