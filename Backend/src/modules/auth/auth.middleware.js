const { isValidObjectId } = require("mongoose");
const { AppError } = require("../../common/errors/app-error");
const { USER_STATUSES } = require("../users/user.constants");
const { User } = require("../users/user.model");
const { verifyAccessToken } = require("./token.service");

const BEARER_PATTERN = /^Bearer ([^\s]+)$/i;

const unauthenticated = () => new AppError(401, "UNAUTHENTICATED", "Authentication required");

// The user is loaded on every request, so a suspension or role change applies
// immediately instead of when the token expires.
const requireAuth = async (req, _res, next) => {
  const token = BEARER_PATTERN.exec(req.get("authorization") ?? "")?.[1];
  const userId = token ? verifyAccessToken(token) : null;
  if (!userId || !isValidObjectId(userId)) {
    throw unauthenticated();
  }

  const user = await User.findById(userId);
  if (user?.status !== USER_STATUSES.ACTIVE) {
    throw unauthenticated();
  }

  req.auth = { userId: String(user._id), role: user.role, user };
  next();
};

// Use after requireAuth.
const requireRole = (...roles) => (req, _res, next) => {
  if (!req.auth) {
    throw unauthenticated();
  }
  if (!roles.includes(req.auth.role)) {
    throw new AppError(403, "FORBIDDEN", "You do not have permission to perform this action");
  }
  next();
};

module.exports = { requireAuth, requireRole };
