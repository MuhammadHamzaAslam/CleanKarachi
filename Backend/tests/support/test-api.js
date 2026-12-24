const { startTestDatabase } = require("./test-database");

const createClient = (baseUrl) =>
  async (method, path, { body, form, token, headers = {} } = {}) => {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { "content-type": "application/json" }),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: form ?? (body === undefined ? undefined : JSON.stringify(body)),
    });
    return { status: response.status, headers: response.headers, body: await response.json() };
  };

// Boots the real Express app over HTTP against a throwaway database.
const startTestApi = async () => {
  const database = await startTestDatabase();
  const app = require("../../src/app");
  const server = await new Promise((resolve) => {
    const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const request = createClient(baseUrl);

  return {
    request,
    stop: async () => {
      await new Promise((resolve) => server.close(resolve));
      await database.stop();
    },
  };
};

module.exports = { createClient, startTestApi };
