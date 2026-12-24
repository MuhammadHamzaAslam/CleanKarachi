const { randomUUID } = require("node:crypto");
const { mock } = require("node:test");
const { createImage } = require("./images");

// Creates accounts directly, so tests do not consume the auth rate limits.
const createAccount = async (overrides = {}) => {
  const { User } = require("../../src/modules/users/user.model");
  const { signAccessToken } = require("../../src/modules/auth/token.service");
  const user = await User.create({
    name: "Ali",
    email: `${randomUUID()}@example.com`,
    passwordHash: "unused",
    role: "CITIZEN",
    status: "ACTIVE",
    ...overrides,
  });
  return { id: String(user._id), email: user.email, token: signAccessToken(user._id) };
};

// Replaces the storage provider with an in-memory one.
const mockStorage = () => {
  const { storage } = require("../../src/adapters/storage");
  const stored = new Set();
  mock.method(storage, "uploadImage", async ({ publicId }) => {
    stored.add(publicId);
    return { publicId, url: `https://cdn.test/${publicId}` };
  });
  mock.method(storage, "deleteImage", async (publicId) => {
    stored.delete(publicId);
  });
  return { storage, stored };
};

const reportFields = (overrides = {}) => ({
  type: "GARBAGE_REPORT",
  category: "HOUSEHOLD",
  description: "Gali ke corner par kachra",
  lat: "24.93",
  lng: "67.11",
  clientRequestId: randomUUID(),
  ...overrides,
});

const reportForm = async (fields, { photos = 1 } = {}) => {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined) form.append(key, value);
  }
  const image = new Blob([await createImage("jpeg")], { type: "image/jpeg" });
  for (let index = 0; index < photos; index += 1) form.append("photos", image, "photo.jpg");
  return form;
};

const postDone = async (api, token, jobId, options = {}) =>
  api.request("POST", `/api/v1/jobs/${jobId}/done`, { token, form: await reportForm({}, options) });

const postReport = async (api, token, fields = reportFields(), options = {}) =>
  api.request("POST", "/api/v1/requests", { token, form: await reportForm(fields, options) });

module.exports = { createAccount, mockStorage, postDone, postReport, reportFields, reportForm };
