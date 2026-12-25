const { successResponse } = require("../../common/http/response");
const { getPublicMap } = require("./map.service");

const getPublicMapController = async (req, res) => {
  res.status(200).json(successResponse(await getPublicMap(req.query)));
};

module.exports = { getPublicMapController };
