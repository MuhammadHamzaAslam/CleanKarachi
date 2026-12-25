const { successResponse } = require("../../common/http/response");
const { detectRecyclables } = require("./recyclable.service");

const detectRecyclablesController = async (req, res) => {
  res.status(200).json(successResponse(await detectRecyclables(req.files[0].buffer)));
};

module.exports = { detectRecyclablesController };
