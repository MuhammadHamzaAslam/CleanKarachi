const mongoose = require("mongoose");
const { DEFAULT_LANGUAGE, USER_LANGUAGES, USER_ROLES, USER_STATUSES } = require("./user.constants");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    passwordHash: { type: String, required: true, select: false },
    // No defaults on role and status: every caller must choose them explicitly.
    role: { type: String, required: true, enum: Object.values(USER_ROLES) },
    status: { type: String, required: true, enum: Object.values(USER_STATUSES) },
    language: { type: String, required: true, enum: USER_LANGUAGES, default: DEFAULT_LANGUAGE },
    // Number of jobs the user currently holds (plan I2). Changed only with a claim.
    activeClaims: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

const User = mongoose.model("User", userSchema);

module.exports = { User };
