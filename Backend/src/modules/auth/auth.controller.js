const { successResponse } = require("../../common/http/response");
const { toAuthUser } = require("./auth.serializer");
const { login, registerCitizen } = require("./auth.service");

const registerController = async (req, res) => {
  res.status(201).json(successResponse(await registerCitizen(req.body)));
};

const loginController = async (req, res) => {
  res.status(200).json(successResponse(await login(req.body)));
};

const meController = (req, res) => {
  res.status(200).json(successResponse(toAuthUser(req.auth.user)));
};

module.exports = { loginController, meController, registerController };
