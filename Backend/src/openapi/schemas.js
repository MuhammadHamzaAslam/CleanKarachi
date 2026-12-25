const { MATERIALS, MAX_RECYCLABLES } = require("../modules/ai/recyclable.schemas");
const { HEAT_LEVELS } = require("../modules/heat/heat.rules");
const { JOB_PRIORITIES, JOB_STATUSES } = require("../modules/jobs/job.constants");
const { MAX_PHOTOS } = require("../modules/media/media.constants");
const { HEAT_RELIEF_TYPES, PLACE_TYPES } = require("../modules/places/place.constants");
const { CATEGORIES, REQUEST_STATUSES, REQUEST_TYPES } = require("../modules/requests/request.constants");
const { USER_LANGUAGES, USER_ROLES } = require("../modules/users/user.constants");

const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const values = (constants) => ({ type: "string", enum: Object.values(constants) });
const list = (items, maxItems) => ({ type: "array", items, ...(maxItems ? { maxItems } : {}) });
const nullable = (schema) => ({ ...schema, type: [schema.type, "null"] });

// Every property is required unless listed as optional, and nothing else may appear.
const object = (properties, { optional = [], ...extra } = {}) => ({
  type: "object",
  properties,
  required: Object.keys(properties).filter((name) => !optional.includes(name)),
  additionalProperties: false,
  ...extra,
});

const id = { type: "string", pattern: "^[a-f0-9]{24}$" };
const dateTime = { type: "string", format: "date-time" };
const text = { type: "string" };
const flag = { type: "boolean" };
const distanceM = { type: "integer", minimum: 0, description: "Meters from the given position" };
const photos = list(ref("Photo"), MAX_PHOTOS);

// What the serializers return. tests/integration/openapi-contract.test.js checks
// real responses against these.
const schemas = {
  Error: object({
    success: { const: false },
    error: object({ code: text, message: text, details: list({}) }),
  }),
  PageMeta: object({ page: { type: "integer" }, limit: { type: "integer" }, hasMore: flag }),
  Location: object({
    lng: { type: "number", minimum: -180, maximum: 180 },
    lat: { type: "number", minimum: -90, maximum: 90 },
  }),
  Photo: object({ url: { type: "string", format: "uri" } }),
  User: object({ id, name: text, email: text, role: values(USER_ROLES), language: values(USER_LANGUAGES) }),
  TokenPair: object({ accessToken: text, refreshToken: text }),
  AuthResult: object({ accessToken: text, refreshToken: text, user: ref("User") }),
  Recyclable: object({ name: text, material: values(MATERIALS), recyclable: flag, tip: text }),
  RecyclableResult: object(
    { items: list(ref("Recyclable"), MAX_RECYCLABLES) },
    { description: "An AI suggestion. Show it as one." },
  ),
  ReportCreated: object({ requestId: id, jobId: id, status: values(REQUEST_STATUSES) }),
  ReportListItem: object(
    {
      id,
      type: values(REQUEST_TYPES),
      category: values(CATEGORIES),
      address: text,
      status: values(REQUEST_STATUSES),
      photos: list(ref("Photo"), 1),
      job: nullable(object({ status: values(JOB_STATUSES) })),
      createdAt: dateTime,
    },
    { optional: ["address"] },
  ),
  ReportDetail: object(
    {
      id,
      type: values(REQUEST_TYPES),
      category: values(CATEGORIES),
      description: text,
      address: text,
      location: ref("Location"),
      status: values(REQUEST_STATUSES),
      photos,
      recyclables: list(ref("Recyclable"), MAX_RECYCLABLES),
      rejectionReason: nullable(text),
      createdAt: dateTime,
      job: nullable(
        object({
          id,
          status: values(JOB_STATUSES),
          claimedAt: nullable(dateTime),
          completedAt: nullable(dateTime),
          afterPhotos: photos,
        }),
      ),
    },
    { optional: ["address"] },
  ),
  DuplicateSuggestion: object(
    {
      jobId: id,
      category: values(CATEGORIES),
      distanceM,
      createdAt: dateTime,
      status: { ...values(JOB_STATUSES), description: "Status of the job" },
      photoUrl: { type: "string", format: "uri" },
    },
    { optional: ["photoUrl"] },
  ),
  JobSummary: object(
    {
      id,
      status: values(JOB_STATUSES),
      kind: values(REQUEST_TYPES),
      category: values(CATEGORIES),
      priority: values(JOB_PRIORITIES),
      description: text,
      address: text,
      location: ref("Location"),
      distanceM: { ...distanceM, description: "Only in nearby lists" },
      photos,
      claimable: flag,
      claimedByMe: flag,
      claimExpiresAt: nullable(dateTime),
      createdAt: dateTime,
      completedAt: { ...nullable(dateTime), description: "Only on finished jobs" },
      afterPhotos: { ...photos, description: "Only on finished jobs" },
    },
    { optional: ["address", "distanceM", "completedAt", "afterPhotos"] },
  ),
  NearbyPlace: object(
    {
      id,
      name: text,
      type: values(HEAT_RELIEF_TYPES),
      address: text,
      location: ref("Location"),
      distanceM,
      isDemo: { ...flag, description: "Sample data, not a real facility" },
    },
    { optional: ["address"] },
  ),
  Heat: object({
    level: values(HEAT_LEVELS),
    feelsLikeC: { type: ["number", "null"], description: "Null when the level is UNKNOWN" },
    simulated: flag,
    advice: list(text),
    places: list(ref("NearbyPlace")),
  }),
  JobPoint: object({
    id,
    kind: { const: "JOB" },
    location: ref("Location"),
    status: values([JOB_STATUSES.OPEN, JOB_STATUSES.CLAIMED]),
    category: values(CATEGORIES),
  }),
  PlacePoint: object({
    id,
    kind: values(HEAT_RELIEF_TYPES),
    location: ref("Location"),
    name: text,
    isDemo: flag,
  }),
  PublicMap: object({ points: list({ oneOf: [ref("JobPoint"), ref("PlacePoint")] }) }),
  AdminPlace: object(
    {
      id,
      name: text,
      type: values(PLACE_TYPES),
      address: text,
      location: ref("Location"),
      isActive: flag,
      isDemo: flag,
      createdAt: dateTime,
      updatedAt: dateTime,
    },
    { optional: ["address"] },
  ),
};

module.exports = { list, object, ref, schemas, values };
