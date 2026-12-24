const mongoose = require("mongoose");

const { ObjectId } = mongoose.Schema.Types;

const HISTORY_ENTITIES = Object.freeze({ REQUEST: "REQUEST", JOB: "JOB" });

const historySchema = new mongoose.Schema(
  {
    entityType: { type: String, required: true, enum: Object.values(HISTORY_ENTITIES) },
    entityId: { type: ObjectId, required: true },
    from: { type: String, required: true },
    to: { type: String, required: true },
    // Null when no person acted, for example when a claim expires.
    actorId: { type: ObjectId, ref: "User", default: null },
    note: { type: String },
  },
  { timestamps: true },
);

const History = mongoose.model("History", historySchema);

module.exports = { HISTORY_ENTITIES, History };
