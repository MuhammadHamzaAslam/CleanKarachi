const mongoose = require("mongoose");
const { geoPointSchema } = require("../../common/validation/geo-point.schema");
const { CATEGORIES, REQUEST_TYPES } = require("../requests/request.constants");
const { ASSIGNEE_TYPES, JOB_PRIORITIES, JOB_STATUSES } = require("./job.constants");

const { ObjectId } = mongoose.Schema.Types;

const jobSchema = new mongoose.Schema(
  {
    // May become empty: linking duplicates moves a request to another job.
    requestIds: [{ type: ObjectId, ref: "Request" }],
    location: { type: geoPointSchema, required: true },
    category: { type: String, required: true, enum: Object.values(CATEGORIES) },
    // The plan has no rule for the initial priority; MEDIUM is the CG-03 example.
    priority: {
      type: String,
      required: true,
      enum: Object.values(JOB_PRIORITIES),
      default: JOB_PRIORITIES.MEDIUM,
    },
    kind: { type: String, required: true, enum: Object.values(REQUEST_TYPES) },
    status: { type: String, required: true, enum: Object.values(JOB_STATUSES), default: JOB_STATUSES.OPEN },
    assigneeType: { type: String, enum: [...Object.values(ASSIGNEE_TYPES), null], default: null },
    volunteerId: { type: ObjectId, ref: "User" },
    teamId: { type: ObjectId, ref: "Team" },
    vehicleId: { type: ObjectId, ref: "Vehicle" },
    zoneId: { type: ObjectId, ref: "ServiceZone" },
    claimedAt: Date,
    startedAt: Date,
    completedAt: Date,
    afterMediaIds: [{ type: ObjectId, ref: "Media" }],
    verifiedBy: { type: ObjectId, ref: "User" },
    verifiedAt: Date,
    reworkReason: { type: String, trim: true },
    eta: { type: new mongoose.Schema({ estimatedAt: Date, basis: String }, { _id: false }) },
    version: { type: Number, required: true, default: 0, min: 0 },
  },
  { timestamps: true },
);

jobSchema.index({ location: "2dsphere" });
jobSchema.index({ status: 1, createdAt: -1 });
jobSchema.index({ volunteerId: 1, status: 1 });
jobSchema.index({ teamId: 1, status: 1 });

const Job = mongoose.model("Job", jobSchema);

module.exports = { Job };
