const { successResponse } = require("../../common/http/response");
const { claimJob, completeJob, releaseJob } = require("./job-lifecycle.service");
const { getVisibleJob, listClaimedJobs, listNearbyJobs } = require("./job-query.service");

const listNearbyJobsController = async (req, res) => {
  const { data, meta } = await listNearbyJobs({ viewerId: req.auth.userId, query: req.query });
  res.status(200).json(successResponse(data, meta));
};

const listClaimedJobsController = async (req, res) => {
  const { data, meta } = await listClaimedJobs({ viewerId: req.auth.userId, query: req.query });
  res.status(200).json(successResponse(data, meta));
};

const getJobController = async (req, res) => {
  const data = await getVisibleJob({ viewerId: req.auth.userId, jobId: req.params.id });
  res.status(200).json(successResponse(data));
};

const claimJobController = async (req, res) => {
  const data = await claimJob({ jobId: req.params.id, volunteerId: req.auth.userId });
  res.status(200).json(successResponse(data));
};

const releaseJobController = async (req, res) => {
  const data = await releaseJob({ jobId: req.params.id, volunteerId: req.auth.userId });
  res.status(200).json(successResponse(data));
};

const completeJobController = async (req, res) => {
  const data = await completeJob({
    jobId: req.params.id,
    volunteerId: req.auth.userId,
    photos: req.files.map((file) => file.buffer),
  });
  res.status(200).json(successResponse(data));
};

module.exports = {
  claimJobController,
  completeJobController,
  getJobController,
  listClaimedJobsController,
  listNearbyJobsController,
  releaseJobController,
};
