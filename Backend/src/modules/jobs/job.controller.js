const { successResponse } = require("../../common/http/response");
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

module.exports = { getJobController, listClaimedJobsController, listNearbyJobsController };
