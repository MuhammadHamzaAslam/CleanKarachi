const { createUserRateLimiter } = require("../../common/middleware/rate-limit");

// Uploads per user per 15 minutes, shared by every upload endpoint.
const UPLOAD_LIMIT = 20;

module.exports = { uploadRateLimiter: createUserRateLimiter(UPLOAD_LIMIT) };
