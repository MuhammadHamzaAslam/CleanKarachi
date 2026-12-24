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

// Returns the user id, or null for any invalid, expired or foreign token.
const verifyAccessToken = (token) => {
  try {
    const { sub } = jwt.verify(token, getEnv().JWT_ACCESS_SECRET, { algorithms: [ALGORITHM] });
    return typeof sub === "string" ? sub : null;
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return null;
    }
    throw error;
  }
};

module.exports = { signAccessToken, verifyAccessToken };
