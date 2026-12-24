const { successResponse } = require("../../common/http/response");
const { listNearbyJobs } = require("./job-query.service");

const listNearbyJobsController = async (req, res) => {
  const { data, meta } = await listNearbyJobs({ viewerId: req.auth.userId, query: req.query });
  res.status(200).json(successResponse(data, meta));
};

module.exports = { listNearbyJobsController };
