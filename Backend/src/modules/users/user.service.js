const { User } = require("./user.model");

const MAX_ACTIVE_CLAIMS = 3; // Plan I2.

// Both functions run in the transaction that changes the claim, so the counter
// always matches the user's claimed jobs. Parallel claims by one user write the
// same document and are therefore serialized by MongoDB.

// Returns false when the user already holds the maximum.
const reserveClaimSlot = async (userId, session) => {
  const { matchedCount } = await User.updateOne(
    // $not also matches accounts created before this counter existed.
    { _id: userId, activeClaims: { $not: { $gte: MAX_ACTIVE_CLAIMS } } },
    { $inc: { activeClaims: 1 } },
    { session },
  );
  return matchedCount === 1;
};

const releaseClaimSlot = async (userId, session) => {
  await User.updateOne({ _id: userId, activeClaims: { $gt: 0 } }, { $inc: { activeClaims: -1 } }, { session });
};

module.exports = { MAX_ACTIVE_CLAIMS, releaseClaimSlot, reserveClaimSlot };
