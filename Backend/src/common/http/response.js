const successResponse = (data, meta) => ({
  success: true,
  data,
  ...(meta ? { meta } : {}),
});

const errorResponse = (code, message, details = []) => ({
  success: false,
  error: { code, message, details },
});

module.exports = { successResponse, errorResponse };
