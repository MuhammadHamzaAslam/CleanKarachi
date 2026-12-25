const { successResponse } = require("../../common/http/response");
const { listDuplicateSuggestions } = require("./request-duplicates.service");
const { createReport, getMyRequest, listMyRequests } = require("./request.service");

const createReportController = async (req, res) => {
  const { created, data } = await createReport({
    citizenId: req.auth.userId,
    report: req.body,
    photos: req.files.map((file) => file.buffer),
  });
  res.status(created ? 201 : 200).json(successResponse(data));
};

const listMyRequestsController = async (req, res) => {
  const { data, meta } = await listMyRequests({ citizenId: req.auth.userId, query: req.query });
  res.status(200).json(successResponse(data, meta));
};

const listDuplicatesController = async (req, res) => {
  res.status(200).json(successResponse(await listDuplicateSuggestions(req.query)));
};

const getMyRequestController = async (req, res) => {
  const data = await getMyRequest({ citizenId: req.auth.userId, requestId: req.params.id });
  res.status(200).json(successResponse(data));
};

module.exports = {
  createReportController,
  getMyRequestController,
  listDuplicatesController,
  listMyRequestsController,
};
