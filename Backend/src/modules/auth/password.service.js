const bcrypt = require("bcryptjs");

const BCRYPT_COST = 12;
// bcrypt ignores everything after 72 bytes, so longer passwords are refused.
const MAX_PASSWORD_BYTES = 72;

const fitsBcrypt = (password) => Buffer.byteLength(password, "utf8") <= MAX_PASSWORD_BYTES;

const hashPassword = (password) => bcrypt.hash(password, BCRYPT_COST);

module.exports = { MAX_PASSWORD_BYTES, fitsBcrypt, hashPassword };
