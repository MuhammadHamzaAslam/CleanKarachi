const { successResponse } = require("../../common/http/response");
const { toAuthUser } = require("./auth.serializer");
const { login, logout, refresh, registerCitizen } = require("./auth.service");

const registerController = async (req, res) => {
  res.status(201).json(successResponse(await registerCitizen(req.body)));
};

const loginController = async (req, res) => {
  res.status(200).json(successResponse(await login(req.body)));
};

const refreshController = async (req, res) => {
  res.status(200).json(successResponse(await refresh(req.body)));
};

// The same reply whether or not the token was known, so it cannot be probed.
const logoutController = async (req, res) => {
  await logout({ userId: req.auth.userId, refreshToken: req.body.refreshToken });
  res.status(200).json(successResponse(null));
};

const meController = (req, res) => {
  res.status(200).json(successResponse(toAuthUser(req.auth.user)));
};

module.exports = { loginController, logoutController, meController, refreshController, registerController };
