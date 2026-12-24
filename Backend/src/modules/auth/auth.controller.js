const { successResponse } = require("../../common/http/response");
const { login, registerCitizen } = require("./auth.service");

const registerController = async (req, res) => {
  res.status(201).json(successResponse(await registerCitizen(req.body)));
};

const loginController = async (req, res) => {
  res.status(200).json(successResponse(await login(req.body)));
};

module.exports = { loginController, registerController };
