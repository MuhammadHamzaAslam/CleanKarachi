const { Router } = require("express");
const { validateRequest } = require("../../common/middleware/validate-request");
const { loginController, registerController } = require("./auth.controller");
const { loginBodySchema, registerBodySchema } = require("./auth.schemas");

const authRoutes = Router();

authRoutes.post("/register", validateRequest({ body: registerBodySchema }), registerController);
authRoutes.post("/login", validateRequest({ body: loginBodySchema }), loginController);

module.exports = { authRoutes };
