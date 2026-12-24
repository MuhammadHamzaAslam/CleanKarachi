const { successResponse } = require("../../common/http/response");
const { registerCitizen } = require("./auth.service");

const registerController = async (req, res) => {
  res.status(201).json(successResponse(await registerCitizen(req.body)));
};

module.exports = { registerController };
