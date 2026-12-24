const { AppError } = require("../../common/errors/app-error");
const { USER_ROLES, USER_STATUSES } = require("../users/user.constants");
const { User } = require("../users/user.model");
const { toAuthUser } = require("./auth.serializer");
const { hashPassword, verifyPassword } = require("./password.service");
const { signAccessToken } = require("./token.service");

const MONGO_DUPLICATE_KEY = 11000;

const createAuthResult = (user) => ({
  accessToken: signAccessToken(user._id),
  user: toAuthUser(user),
});

const registerCitizen = async ({ name, email, password, language }) => {
  const passwordHash = await hashPassword(password);

  try {
    const user = await User.create({
      name,
      email,
      passwordHash,
      language,
      role: USER_ROLES.CITIZEN,
      status: USER_STATUSES.ACTIVE,
    });
    return createAuthResult(user);
  } catch (error) {
    // The unique index decides, so concurrent registrations cannot both succeed.
    if (error?.code === MONGO_DUPLICATE_KEY) {
      throw new AppError(409, "EMAIL_TAKEN", "An account with this email already exists");
    }
    throw error;
  }
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+passwordHash");
  const passwordMatches = await verifyPassword(password, user?.passwordHash);

  // Unknown email, wrong password and inactive account are indistinguishable.
  if (!passwordMatches || user.status !== USER_STATUSES.ACTIVE) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  return createAuthResult(user);
};

module.exports = { login, registerCitizen };
