const { loadPhotos } = require("../media/media.service");
const { JOB_STATUSES } = require("./job.constants");
const { Job } = require("./job.model");
const { isClaimExpired } = require("./job.rules");

// Expired claims stay stored until the next claim recovers them. Until then the
// reporter is shown what is true: the job is open again.
const withoutExpiredClaim = (job) =>
  isClaimExpired(job, new Date()) ? { ...job, status: JOB_STATUSES.OPEN, claimedAt: undefined } : job;

// Must run inside the transaction that creates the request.
const createOpenJob = async ({ requestId, kind, category, location }, session) => {
  const [job] = await Job.create([{ requestIds: [requestId], kind, category, location }], { session });
  return job;
};

const getJobStatuses = async (jobIds) => {
  const jobs = await Job.find({ _id: { $in: jobIds } }, { status: 1, claimedAt: 1 }).lean();
  return new Map(jobs.map((job) => [String(job._id), { status: withoutExpiredClaim(job).status }]));
};

// Progress for the reporter (CG-06). Does not reveal who is doing the work.
const getJobProgress = async (jobId) => {
  const found = await Job.findById(jobId, { status: 1, claimedAt: 1, completedAt: 1, afterMediaIds: 1 }).lean();
  if (!found) {
    return null;
  }
  const job = withoutExpiredClaim(found);
  const photosOf = await loadPhotos(job.afterMediaIds);
  return {
    id: String(job._id),
    status: job.status,
    claimedAt: job.claimedAt ?? null,
    completedAt: job.completedAt ?? null,
    afterPhotos: photosOf(job.afterMediaIds),
  };
};

module.exports = { createOpenJob, getJobProgress, getJobStatuses };
