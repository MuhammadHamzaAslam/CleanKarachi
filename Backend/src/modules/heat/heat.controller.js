const { successResponse } = require("../../common/http/response");
const { getHeat } = require("./heat.service");

const getHeatController = async (req, res) => {
  res.status(200).json(successResponse(await getHeat(req.query)));
};

module.exports = { getHeatController };
