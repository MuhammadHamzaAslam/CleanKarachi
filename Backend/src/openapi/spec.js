const { z } = require("zod");
const { idParamsSchema } = require("../common/validation/id.schemas");
const { MAX_RECYCLABLES, recyclablesSchema } = require("../modules/ai/recyclable.schemas");
const { loginBodySchema, refreshTokenBodySchema, registerBodySchema } = require("../modules/auth/auth.schemas");
const { heatQuerySchema } = require("../modules/heat/heat.schemas");
const { claimedQuerySchema, nearbyQuerySchema } = require("../modules/jobs/job.schemas");
const { publicMapQuerySchema } = require("../modules/map/map.schemas");
const { IMAGE_MIME_TYPES, MAX_PHOTOS } = require("../modules/media/media.constants");
const { nearbyPlacesQuerySchema } = require("../modules/places/place.schemas");
const {
  adminPlacesQuerySchema,
  createPlaceBodySchema,
  updatePlaceBodySchema,
} = require("../modules/places/place-admin.schemas");
const { createReportBodySchema, duplicatesQuerySchema, listQuerySchema } = require("../modules/requests/request.schemas");
const { USER_ROLES } = require("../modules/users/user.constants");
const { list, object, ref, schemas } = require("./schemas");

const ANY_ROLE = Object.values(USER_ROLES);
const { ADMIN, CITIZEN } = USER_ROLES;

const ERRORS = {
  VALIDATION_ERROR: [400, "A field is missing or wrong, or the body is malformed"],
  UNAUTHENTICATED: [401, "The token is missing, invalid or expired, or the account is not active"],
  INVALID_CREDENTIALS: [401, "Login failed; the reason is not given"],
  FORBIDDEN: [403, "The role may not do this"],
  NOT_FOUND: [404, "It does not exist, or is not visible to the caller"],
  EMAIL_TAKEN: [409, "An account with this email exists"],
  JOB_ALREADY_CLAIMED: [409, "Someone holds an active claim"],
  CLAIM_LIMIT_REACHED: [409, "The caller already holds 3 active claims"],
  JOB_NOT_CLAIMABLE: [409, "Hazardous and pickup jobs are not for volunteers"],
  INVALID_TRANSITION: [409, "The state of the job, or a missing active claim, does not allow this"],
  FILE_TOO_LARGE: [413, "A photo is over 5 MB, or a JSON body over 2 MB"],
  UNSUPPORTED_MEDIA: [415, "Not a valid JPEG, PNG or WebP image, or an unsupported body encoding"],
  RATE_LIMITED: [429, "Too many requests"],
  AI_UNAVAILABLE: [502, "The AI provider failed, timed out or gave an unusable answer"],
  INTERNAL_ERROR: [500, "Unexpected failure"],
};

// Limits and formats come from the Zod schemas that validate the requests.
const toJsonSchema = (schema, io) => {
  const converted = z.toJSONSchema(schema, { io, unrepresentable: "any" });
  delete converted.$schema;
  return converted;
};

const withDetails = (schema, details) => ({
  ...schema,
  properties: Object.fromEntries(
    Object.entries(schema.properties).map(([name, property]) => [name, { ...property, ...details[name] }]),
  ),
});

// Query values are text on the wire. The output side of a schema describes the
// number they must hold; the input side tells which ones may be left out.
const toParameters = (schema, location) => {
  const { properties } = toJsonSchema(schema, "output");
  const required = toJsonSchema(schema, "input").required ?? [];
  return Object.entries(properties).map(([name, property]) => ({
    name,
    in: location,
    required: required.includes(name),
    schema: property,
  }));
};

const json = (schema, details = {}) => ({
  required: true,
  content: { "application/json": { schema: withDetails(toJsonSchema(schema, "input"), details) } },
});

const photoFiles = { type: "string", contentMediaType: "application/octet-stream" };
const multipart = (schema) => ({
  required: true,
  description: `Images may be ${IMAGE_MIME_TYPES.join(", ")}, at most 5 MB each. EXIF and GPS data are removed.`,
  content: { "multipart/form-data": { schema } },
});
const photosField = { ...list(photoFiles, MAX_PHOTOS), minItems: 1 };

const reportFields = toJsonSchema(createReportBodySchema, "input");
const { lat, lng } = toJsonSchema(duplicatesQuerySchema, "output").properties;
const describedFields = withDetails(reportFields, {
  clientRequestId: { description: "Chosen by the client. Keep it when retrying: a repeat returns the first report." },
  recyclables: {
    contentMediaType: "application/json",
    contentSchema: toJsonSchema(recyclablesSchema, "input"),
    description: `JSON text: the suggestion from /ai/recyclables, at most ${MAX_RECYCLABLES} items`,
  },
});
const reportBody = multipart({
  ...describedFields,
  properties: { photos: photosField, ...describedFields.properties, lat, lng },
  required: ["photos", ...describedFields.required],
});

const success = (data, { paged, description }) => ({
  description,
  content: {
    "application/json": {
      schema: object({ success: { const: true }, data, ...(paged ? { meta: ref("PageMeta") } : {}) }),
    },
  },
});

const failures = (codes) => {
  const byStatus = Map.groupBy(codes, (code) => ERRORS[code][0]);
  return [...byStatus].map(([status, group]) => [
    status,
    {
      description: group.map((code) => `\`${code}\`: ${ERRORS[code][1]}`).join(". "),
      ...(status === 429
        ? { headers: { "Retry-After": { description: "Seconds to wait", schema: { type: "integer" } } } }
        : {}),
      content: {
        "application/json": {
          schema: {
            allOf: [ref("Error"), { properties: { error: { properties: { code: { enum: group } } } } }],
          },
        },
      },
    },
  ]);
};

const impliedErrors = ({ roles, query, params, body }) => [
  ...(query || params || body ? ["VALIDATION_ERROR"] : []),
  ...(roles ? ["UNAUTHENTICATED"] : []),
  ...(roles && roles !== ANY_ROLE ? ["FORBIDDEN"] : []),
  ...(params ? ["NOT_FOUND"] : []),
  ...(body ? ["FILE_TOO_LARGE", "UNSUPPORTED_MEDIA"] : []),
  "RATE_LIMITED",
  "INTERNAL_ERROR",
];

const operation = ({ id, tag, summary, description, roles, query, params, body, data, paged, created, errors = [], more }) => ({
  operationId: id,
  tags: [tag],
  summary,
  ...(description ? { description } : {}),
  security: roles ? [{ bearerAuth: [] }] : [],
  ...(roles ? { "x-roles": roles } : {}),
  ...(query || params
    ? { parameters: [...(params ? toParameters(params, "path") : []), ...(query ? toParameters(query, "query") : [])] }
    : {}),
  ...(body ? { requestBody: body } : {}),
  responses: Object.fromEntries([
    [created ? 201 : 200, success(data, { paged, description: created ? "Created" : "OK" })],
    ...(more ?? []),
    ...failures([...impliedErrors({ roles, query, params, body }), ...errors]),
  ]),
});

const nothing = { type: "null" };
const citizen = [CITIZEN];
const admin = [ADMIN];
const byId = idParamsSchema;
const timestamp = { type: "string", format: "date-time" };

const healthOperation = (id, summary, data, more = {}) => ({
  operationId: id,
  tags: ["Health"],
  summary,
  security: [],
  responses: { 200: success(data, { description: "OK" }), ...more },
});
const readiness = (status, database) => object({ status: { const: status }, database: { const: database }, timestamp });

const paths = {
  "/health": {
    get: healthOperation("getHealth", "Tells that the process runs", object({
      status: { const: "ok" },
      service: { type: "string" },
      timestamp,
    })),
  },
  "/ready": {
    get: healthOperation("getReadiness", "Tells whether MongoDB is connected", readiness("ready", "connected"), {
      503: success(readiness("not_ready", "disconnected"), { description: "Not ready" }),
    }),
  },
  "/api/v1/auth/register": {
    post: operation({
      id: "register",
      tag: "Auth",
      summary: "Create a citizen account and sign in",
      description: "Every new account is a CITIZEN. 10 attempts per IP address in 15 minutes.",
      body: json(registerBodySchema, {
        email: { format: "email" },
        password: { description: "At most 72 bytes", writeOnly: true },
      }),
      data: ref("AuthResult"),
      created: true,
      errors: ["EMAIL_TAKEN"],
    }),
  },
  "/api/v1/auth/login": {
    post: operation({
      id: "login",
      tag: "Auth",
      summary: "Sign in",
      description: "10 attempts per IP address in 15 minutes.",
      body: json(loginBodySchema, { email: { format: "email" }, password: { writeOnly: true } }),
      data: ref("AuthResult"),
      errors: ["INVALID_CREDENTIALS"],
    }),
  },
  "/api/v1/auth/refresh": {
    post: operation({
      id: "refresh",
      tag: "Auth",
      summary: "Exchange a refresh token for a new pair",
      description:
        "Each refresh token works once and lasts 30 days. Sending a used one again ends that login, so never send the same token twice in parallel. 100 attempts per IP address in 15 minutes.",
      body: json(refreshTokenBodySchema),
      data: ref("TokenPair"),
      errors: ["UNAUTHENTICATED"],
    }),
  },
  "/api/v1/auth/logout": {
    post: operation({
      id: "logout",
      tag: "Auth",
      summary: "End this login",
      description:
        "Other devices stay signed in. The reply is the same for unknown tokens and for those of other users, which change nothing. An access token already issued works until it expires.",
      roles: ANY_ROLE,
      body: json(refreshTokenBodySchema),
      data: nothing,
    }),
  },
  "/api/v1/auth/me": {
    get: operation({ id: "getMe", tag: "Auth", summary: "The signed-in user", roles: ANY_ROLE, data: ref("User") }),
  },
  "/api/v1/requests": {
    post: operation({
      id: "createReport",
      tag: "Reports",
      summary: "Report garbage",
      description: "Also creates one open job. Shares a limit of 20 uploads per user in 15 minutes with job proofs.",
      roles: citizen,
      body: reportBody,
      data: ref("ReportCreated"),
      created: true,
      more: [[200, success(ref("ReportCreated"), { description: "This clientRequestId was already used: the first report" })]],
    }),
  },
  "/api/v1/requests/mine": {
    get: operation({
      id: "listMyReports",
      tag: "Reports",
      summary: "The caller's reports, newest first",
      roles: citizen,
      query: listQuerySchema,
      data: list(ref("ReportListItem")),
      paged: true,
    }),
  },
  "/api/v1/requests/duplicates": {
    get: operation({
      id: "listDuplicateSuggestions",
      tag: "Reports",
      summary: "Reports that may describe the same garbage",
      description:
        "Unresolved reports of the same category within 100 meters from the last 72 hours, nearest first. A suggestion only: it never blocks or merges a report.",
      roles: citizen,
      query: duplicatesQuerySchema,
      data: list(ref("DuplicateSuggestion"), 5),
    }),
  },
  "/api/v1/requests/{id}": {
    get: operation({
      id: "getMyReport",
      tag: "Reports",
      summary: "One of the caller's own reports",
      roles: citizen,
      params: byId,
      data: ref("ReportDetail"),
    }),
  },
  "/api/v1/jobs/nearby": {
    get: operation({
      id: "listNearbyJobs",
      tag: "Jobs",
      summary: "Available garbage jobs, nearest first",
      description: "Hazardous jobs are listed with claimable false.",
      roles: citizen,
      query: nearbyQuerySchema,
      data: list(ref("JobSummary")),
      paged: true,
    }),
  },
  "/api/v1/jobs/claimed": {
    get: operation({
      id: "listClaimedJobs",
      tag: "Jobs",
      summary: "The caller's claimed or finished jobs, latest first",
      roles: citizen,
      query: claimedQuerySchema,
      data: list(ref("JobSummary")),
      paged: true,
    }),
  },
  "/api/v1/jobs/{id}": {
    get: operation({
      id: "getJob",
      tag: "Jobs",
      summary: "An available job, or one of the caller's own",
      roles: citizen,
      params: byId,
      data: ref("JobSummary"),
    }),
  },
  "/api/v1/jobs/{id}/claim": {
    post: operation({
      id: "claimJob",
      tag: "Jobs",
      summary: "Take a job for 24 hours",
      roles: citizen,
      params: byId,
      data: ref("JobSummary"),
      errors: ["JOB_ALREADY_CLAIMED", "CLAIM_LIMIT_REACHED", "JOB_NOT_CLAIMABLE", "INVALID_TRANSITION"],
    }),
  },
  "/api/v1/jobs/{id}/release": {
    post: operation({
      id: "releaseJob",
      tag: "Jobs",
      summary: "Give a claimed job back",
      roles: citizen,
      params: byId,
      data: ref("JobSummary"),
      errors: ["INVALID_TRANSITION"],
    }),
  },
  "/api/v1/jobs/{id}/done": {
    post: operation({
      id: "completeJob",
      tag: "Jobs",
      summary: "Finish a claimed job with photos of the clean spot",
      description: "Resolves the report. Shares a limit of 20 uploads per user in 15 minutes with reports.",
      roles: citizen,
      params: byId,
      body: multipart({ type: "object", properties: { photos: photosField }, required: ["photos"] }),
      data: ref("JobSummary"),
      errors: ["INVALID_TRANSITION"],
    }),
  },
  "/api/v1/heat": {
    get: operation({
      id: "getHeat",
      tag: "Heat, places and map",
      summary: "Heat level, advice and water or shade nearby",
      description: "simulate has an effect only when the server runs in demo mode.",
      query: heatQuerySchema,
      data: ref("Heat"),
    }),
  },
  "/api/v1/places/nearby": {
    get: operation({
      id: "listNearbyPlaces",
      tag: "Heat, places and map",
      summary: "Active water and shade points, nearest first",
      query: nearbyPlacesQuerySchema,
      data: list(ref("NearbyPlace")),
      paged: true,
    }),
  },
  "/api/v1/map/public": {
    get: operation({
      id: "getPublicMap",
      tag: "Heat, places and map",
      summary: "Garbage, water and shade points for everyone",
      description: "The nearest 100 garbage points and the nearest 100 places. Never says who reported or who cleans.",
      query: publicMapQuerySchema,
      data: ref("PublicMap"),
    }),
  },
  "/api/v1/ai/recyclables": {
    post: operation({
      id: "detectRecyclables",
      tag: "AI",
      summary: "Suggest which items in a photo can be recycled",
      description: "Can take up to 15 seconds. 10 calls per user in 15 minutes. Nothing is stored.",
      roles: citizen,
      body: multipart({ type: "object", properties: { photo: photoFiles }, required: ["photo"] }),
      data: ref("RecyclableResult"),
      errors: ["AI_UNAVAILABLE"],
    }),
  },
  "/api/v1/admin/places": {
    get: operation({
      id: "listPlaces",
      tag: "Admin",
      summary: "All places, newest first, including inactive ones",
      roles: admin,
      query: adminPlacesQuerySchema,
      data: list(ref("AdminPlace")),
      paged: true,
    }),
    post: operation({
      id: "createPlace",
      tag: "Admin",
      summary: "Add a place",
      roles: admin,
      body: json(createPlaceBodySchema),
      data: ref("AdminPlace"),
      created: true,
    }),
  },
  "/api/v1/admin/places/{id}": {
    patch: operation({
      id: "updatePlace",
      tag: "Admin",
      summary: "Change the given fields of a place",
      description: "Send at least one field. An empty or null address removes it.",
      roles: admin,
      params: byId,
      body: json(updatePlaceBodySchema),
      data: ref("AdminPlace"),
    }),
    delete: operation({
      id: "deletePlace",
      tag: "Admin",
      summary: "Delete a place for good",
      roles: admin,
      params: byId,
      data: nothing,
    }),
  },
};

const buildOpenApi = () => ({
  openapi: "3.1.0",
  info: {
    title: "Saaf Karachi API",
    version: "1.0.0",
    description:
      "Implemented routes only. Generated by `npm run openapi`; do not edit by hand. Unknown request fields are ignored. Every response has an X-Request-Id header.",
  },
  servers: [{ url: "/" }],
  tags: ["Health", "Auth", "Reports", "Jobs", "Heat, places and map", "AI", "Admin"].map((name) => ({ name })),
  paths,
  components: {
    schemas,
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT", description: "Access token, valid for 15 minutes" },
    },
  },
});

module.exports = { buildOpenApi };
