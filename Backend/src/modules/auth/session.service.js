const { createHmac, randomBytes, randomUUID } = require("node:crypto");
const { getEnv } = require("../../config/env");
const { withTransaction } = require("../../database/transaction");
const { Session } = require("./session.model");

const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // Plan K1.

// Keyed, so a copy of the database is not enough to test guesses.
const hashToken = (token) => createHmac("sha256", getEnv().JWT_REFRESH_SECRET).update(token).digest("hex");

// The raw token exists only in the reply to the client.
const issueToken = async ({ userId, familyId }, session) => {
  const refreshToken = randomBytes(32).toString("base64url");
  await Session.create(
    [
      {
        userId,
        familyId,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
      },
    ],
    { session },
  );
  return refreshToken;
};

const startSession = (userId) => issueToken({ userId, familyId: randomUUID() });

// In a transaction, so it cannot miss a token that a parallel rotation is adding:
// both change the current token's document, and MongoDB makes one of them retry.
const revokeFamily = (familyId) =>
  withTransaction((session) =>
    Session.updateMany({ familyId, revokedAt: null }, { revokedAt: new Date() }, { session }),
  );

// Exchanges a token for its successor. `isAllowed(userId, session)` may refuse.
// Returns null when the token is not valid. If we issued it, that means it was used
// before, was revoked, or its owner lost access: the whole login is then ended,
// because a used token that comes back may have been stolen (F-AUTH-03).
const rotateToken = async (refreshToken, isAllowed) => {
  const tokenHash = hashToken(refreshToken);

  const rotated = await withTransaction(async (session) => {
    // One atomic update, so of several parallel attempts only one gets a successor.
    const current = await Session.findOneAndUpdate(
      { tokenHash, usedAt: null, revokedAt: null, expiresAt: { $gt: new Date() } },
      { usedAt: new Date() },
      { session },
    );
    if (!current || !(await isAllowed(current.userId, session))) {
      return null;
    }
    const { userId, familyId } = current;
    return { userId, refreshToken: await issueToken({ userId, familyId }, session) };
  });

  if (!rotated) {
    const known = await Session.findOne({ tokenHash }, { familyId: 1 }).lean();
    if (known) {
      await revokeFamily(known.familyId);
    }
  }
  return rotated;
};

// Ends the login a token belongs to. The owner is part of the query, so another
// user's token, like an unknown one, changes nothing.
const endSession = async ({ userId, refreshToken }) => {
  const found = await Session.findOne({ tokenHash: hashToken(refreshToken), userId }, { familyId: 1 }).lean();
  if (found) {
    await revokeFamily(found.familyId);
  }
};

module.exports = { REFRESH_TOKEN_TTL_MS, endSession, hashToken, rotateToken, startSession };
