const assert = require("node:assert/strict");
const { readFileSync, readdirSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");

Object.assign(process.env, {
  MONGODB_URI: "mongodb://127.0.0.1:1/unused",
  JWT_ACCESS_SECRET: "test-access-secret",
  JWT_REFRESH_SECRET: "test-refresh-secret",
});

const app = require("../../src/app");
const { envSchema } = require("../../src/config/env");
const { buildOpenApi } = require("../../src/openapi/spec");

const ROOT = path.join(__dirname, "../..");
const read = (file) => readFileSync(path.join(ROOT, file), "utf8");
const api = read("docs/api.md");
const readme = read("README.md");
const documentedRoutes = [...api.matchAll(/^### `([A-Z]+) (\S+)`$/gm)].map(([, method, url]) => `${method} ${url}`);

// Reads the routes out of Express. A router does not reveal where it is mounted,
// so each one is matched against the documented prefixes.
const listRoutes = () => {
  const prefixes = [...new Set(documentedRoutes.map((route) => route.match(/ (\/api\/v1\/[^/]+)/)?.[1] ?? ""))];
  return app.router.stack
    .filter((layer) => layer.handle.stack)
    .flatMap((layer) => {
      const prefix = layer.slash ? "" : prefixes.find((candidate) => candidate && layer.match(candidate));
      assert.notEqual(prefix, undefined, "a router is mounted at an undocumented path");
      return layer.handle.stack
        .filter(({ route }) => route)
        .flatMap(({ route }) =>
          Object.keys(route.methods).map(
            (method) => `${method.toUpperCase()} ${prefix}${route.path === "/" ? "" : route.path}`,
          ),
        );
    });
};

test("the API reference lists exactly the implemented routes", () => {
  const routes = listRoutes();
  assert.ok(routes.length >= 25);
  assert.deepEqual([...documentedRoutes].sort(), routes.sort());
});

const openapi = JSON.parse(read("docs/openapi.json"));
const openapiRoutes = Object.entries(openapi.paths).flatMap(([url, item]) =>
  Object.keys(item).map((method) => `${method.toUpperCase()} ${url.replaceAll(/\{(\w+)\}/g, ":$1")}`),
);

test("the OpenAPI file lists exactly the implemented routes", () => {
  assert.deepEqual(openapiRoutes.sort(), listRoutes().sort());
});

test("the OpenAPI file is up to date; run npm run openapi if not", () => {
  assert.deepEqual(openapi, JSON.parse(JSON.stringify(buildOpenApi())));
});

test("the OpenAPI file is valid", async () => {
  const { Validator } = await import("@seriousme/openapi-schema-validator");
  const result = await new Validator().validate(structuredClone(openapi));
  assert.deepEqual(result, { valid: true });
  const ids = Object.values(openapi.paths).flatMap((item) => Object.values(item).map(({ operationId }) => operationId));
  assert.equal(new Set(ids).size, ids.length);
});

test("the OpenAPI file knows exactly the documented error codes", () => {
  const codes = [...JSON.stringify(openapi).matchAll(/"code":\{"enum":\[([^\]]+)\]/g)].flatMap(([, group]) => JSON.parse(`[${group}]`));
  const documented = [...api.matchAll(/^\| \d{3} +\| `([A-Z_]+)`/gm)].map(([, code]) => code);
  assert.deepEqual([...new Set(codes)].sort(), documented.sort());
});

test("the API reference explains exactly the error codes in use", () => {
  const source = readdirSync(path.join(ROOT, "src"), { recursive: true })
    .filter((file) => file.endsWith(".js"))
    .map((file) => read(path.join("src", file)))
    .join("\n");
  const used = [...source.matchAll(/\b[45]\d\d(?:,|: \[)\s*"([A-Z_]+)"|errorResponse\(\s*"([A-Z_]+)"/g)];
  const documented = [...api.matchAll(/^\| \d{3} +\| `([A-Z_]+)`/gm)].map(([, code]) => code);
  assert.deepEqual([...new Set(used.map((match) => match[1] ?? match[2]))].sort(), documented.sort());
});

test("every JSON example is valid", () => {
  const examples = [...api.matchAll(/```json\n([\s\S]*?)```/g)];
  assert.ok(examples.length >= 7);
  for (const [, example] of examples) assert.doesNotThrow(() => JSON.parse(example), example);
});

test("README and .env.example list exactly the variables the server reads", () => {
  const variables = Object.keys(envSchema.shape).sort();
  const documented = [...readme.matchAll(/^\| `([A-Z_]+)` +\|/gm)].map(([, name]) => name).sort();
  const example = [...read(".env.example").matchAll(/^([A-Z_]+)=/gm)].map(([, name]) => name).sort();
  assert.deepEqual(documented, variables);
  assert.deepEqual(example, variables);
});

test("README lists exactly the available commands, and links that exist", () => {
  const scripts = Object.keys(JSON.parse(read("package.json")).scripts).sort();
  const documented = [...readme.matchAll(/^\| `npm (?:run )?([\w:]+)` +\|/gm)].map(([, name]) => name).sort();
  assert.deepEqual(documented, scripts);
  for (const [, link] of readme.matchAll(/\]\((docs\/[^)#]+)\)/g)) assert.doesNotThrow(() => read(link), link);
});

test(".env.example holds no secrets", () => {
  for (const name of ["MONGODB_URI", "JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET", "CLOUDINARY_API_SECRET", "GEMINI_API_KEY"]) {
    assert.match(read(".env.example"), new RegExp(`^${name}=\\r?$`, "m"));
  }
});
