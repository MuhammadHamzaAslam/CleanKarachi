const { successResponse } = require("../../common/http/response");
const { createPlace, deletePlace, listPlaces, updatePlace } = require("./place-admin.service");

const listPlacesController = async (req, res) => {
  const { data, meta } = await listPlaces(req.query);
  res.status(200).json(successResponse(data, meta));
};

const createPlaceController = async (req, res) => {
  res.status(201).json(successResponse(await createPlace(req.body)));
};

const updatePlaceController = async (req, res) => {
  res.status(200).json(successResponse(await updatePlace(req.params.id, req.body)));
};

const deletePlaceController = async (req, res) => {
  await deletePlace(req.params.id);
  res.status(200).json(successResponse(null));
};

module.exports = { createPlaceController, deletePlaceController, listPlacesController, updatePlaceController };
