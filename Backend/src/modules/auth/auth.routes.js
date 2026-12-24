const { Router } = require("express");
const { validateRequest } = require("../../common/middleware/validate-request");
const { registerController } = require("./auth.controller");
const { registerBodySchema } = require("./auth.schemas");

const authRoutes = Router();

authRoutes.post("/register", validateRequest({ body: registerBodySchema }), registerController);

module.exports = { authRoutes };
