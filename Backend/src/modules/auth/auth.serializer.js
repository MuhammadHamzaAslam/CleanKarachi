// CG-01 user shape. Whitelisted so new model fields never leak by accident.
const toAuthUser = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
  language: user.language,
});

module.exports = { toAuthUser };
