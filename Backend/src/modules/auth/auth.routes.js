const { Router } = require("express");
const { validateRequest } = require("../../common/middleware/validate-request");
const { loginController, meController, registerController } = require("./auth.controller");
const { requireAuth } = require("./auth.middleware");
const { loginBodySchema, registerBodySchema } = require("./auth.schemas");

const authRoutes = Router();

authRoutes.post("/register", validateRequest({ body: registerBodySchema }), registerController);
authRoutes.post("/login", validateRequest({ body: loginBodySchema }), loginController);
authRoutes.get("/me", requireAuth, meController);

module.exports = { authRoutes };
