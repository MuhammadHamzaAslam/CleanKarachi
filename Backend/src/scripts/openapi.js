const { writeFileSync } = require("node:fs");
const path = require("node:path");
const { buildOpenApi } = require("../openapi/spec");

const OUTPUT = path.join(__dirname, "../../docs/openapi.json");

writeFileSync(OUTPUT, `${JSON.stringify(buildOpenApi(), null, 2)}\n`);
console.info("Wrote docs/openapi.json");
