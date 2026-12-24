const { loadPhotos } = require("../media/media.service");
const { Job } = require("./job.model");

// Must run inside the transaction that creates the request.
const createOpenJob = async ({ requestId, kind, category, location }, session) => {
  const [job] = await Job.create([{ requestIds: [requestId], kind, category, location }], { session });
  return job;
};

const getJobStatuses = async (jobIds) => {
  const jobs = await Job.find({ _id: { $in: jobIds } }, { status: 1 }).lean();
  return new Map(jobs.map((job) => [String(job._id), { status: job.status }]));
};

// Progress for the reporter (CG-06). Does not reveal who is doing the work.
const getJobProgress = async (jobId) => {
  const job = await Job.findById(jobId, { status: 1, claimedAt: 1, completedAt: 1, afterMediaIds: 1 }).lean();
  if (!job) {
    return null;
  }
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
