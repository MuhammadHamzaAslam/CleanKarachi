const bcrypt = require("bcryptjs");

const BCRYPT_COST = 12;
// bcrypt ignores everything after 72 bytes, so longer passwords are refused.
const MAX_PASSWORD_BYTES = 72;

const fitsBcrypt = (password) => Buffer.byteLength(password, "utf8") <= MAX_PASSWORD_BYTES;

const hashPassword = (password) => bcrypt.hash(password, BCRYPT_COST);

// Compared against when no account exists, so both failures cost one bcrypt check.
const DUMMY_HASH = bcrypt.hashSync("no-such-account", BCRYPT_COST);

const verifyPassword = async (password, passwordHash) => {
  const matches = await bcrypt.compare(password, passwordHash ?? DUMMY_HASH);
  return Boolean(passwordHash) && fitsBcrypt(password) && matches;
};

module.exports = { MAX_PASSWORD_BYTES, fitsBcrypt, hashPassword, verifyPassword };
