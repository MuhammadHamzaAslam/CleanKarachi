const { findNearby } = require("../../database/nearby");
const { getJobStatuses } = require("../jobs/job.service");
const { loadPhotos } = require("../media/media.service");
const { REQUEST_STATUSES, REQUEST_TYPES } = require("./request.constants");
const { Request } = require("./request.model");
const { toDuplicateSuggestion } = require("./request.serializer");

// Plan I4.
const RADIUS_M = 100;
const WINDOW_MS = 72 * 60 * 60 * 1000;
const MAX_SUGGESTIONS = 5;
const UNRESOLVED_STATUSES = [REQUEST_STATUSES.SUBMITTED, REQUEST_STATUSES.APPROVED];

// Reports that may describe the same garbage, nearest first. Only reads: merging or
// deleting is never automatic.
const listDuplicateSuggestions = async ({ lat, lng, category }) => {
  const { items } = await findNearby(Request, {
    filter: {
      type: REQUEST_TYPES.GARBAGE_REPORT,
      category,
      status: { $in: UNRESOLVED_STATUSES },
      createdAt: { $gte: new Date(Date.now() - WINDOW_MS) },
    },
    query: { lat, lng, radiusM: RADIUS_M, page: 1, limit: MAX_SUGGESTIONS },
  });

  const [jobs, photosOf] = await Promise.all([
    getJobStatuses(items.map((item) => item.jobId)),
    loadPhotos(items.flatMap((item) => item.mediaIds.slice(0, 1))),
  ]);
  return items.flatMap((item) => {
    const job = jobs.get(String(item.jobId));
    return job ? [toDuplicateSuggestion(item, { job, photo: photosOf(item.mediaIds)[0] })] : [];
  });
};

module.exports = { MAX_SUGGESTIONS, RADIUS_M, WINDOW_MS, listDuplicateSuggestions };
