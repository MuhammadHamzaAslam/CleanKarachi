const jwt = require("jsonwebtoken");
const { getEnv } = require("../../config/env");

const ACCESS_TOKEN_TTL = "1d"; // Plan K1: 1 day in P0, 15 minutes once refresh lands in P1.
const ALGORITHM = "HS256";

// Only the user id is signed. Role and status are read from the database.
const signAccessToken = (userId) =>
  jwt.sign({}, getEnv().JWT_ACCESS_SECRET, {
    algorithm: ALGORITHM,
    expiresIn: ACCESS_TOKEN_TTL,
    subject: String(userId),
  });

module.exports = { ALGORITHM, signAccessToken };
