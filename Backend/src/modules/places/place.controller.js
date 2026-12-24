const { successResponse } = require("../../common/http/response");
const { listNearbyPlaces } = require("./place.service");

const listNearbyPlacesController = async (req, res) => {
  const { data, meta } = await listNearbyPlaces(req.query);
  res.status(200).json(successResponse(data, meta));
};

module.exports = { listNearbyPlacesController };
