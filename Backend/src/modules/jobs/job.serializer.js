const { toLatLng } = require("../../common/validation/geo-point.schema");
const { JOB_STATUSES } = require("./job.constants");
const { getClaimExpiry, isClaimable, isClaimExpired } = require("./job.rules");

// CG-03 JobSummary. Never includes the reporter or the volunteer.
const toJobSummary = (job, { report, afterPhotos = [], viewerId, now }) => ({
  id: String(job._id),
  status: job.status,
  kind: job.kind,
  category: job.category,
  priority: job.priority,
  description: report?.description ?? "",
  address: report?.address,
  location: toLatLng(job.location),
  distanceM: job.distanceM === undefined ? undefined : Math.round(job.distanceM),
  photos: report?.photos ?? [],
  claimable: isClaimable(job, now),
  claimedByMe: String(job.volunteerId) === viewerId && !isClaimExpired(job, now),
  claimExpiresAt: getClaimExpiry(job),
  createdAt: job.createdAt,
  ...(job.status === JOB_STATUSES.DONE ? { completedAt: job.completedAt ?? null, afterPhotos } : {}),
});

module.exports = { toJobSummary };
