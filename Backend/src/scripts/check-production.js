const { checkProductionConfig } = require("../config/production-check");
const { findReleaseBlockers } = require("../config/release-gate");

// Reports what a production start would decide. Starts, deploys and changes nothing.
const { warnings } = checkProductionConfig(process.env);
const blockers = findReleaseBlockers(process.env);
warnings.forEach((warning) => console.log(`WARNING  ${warning}`));
blockers.forEach((blocker) => console.log(`BLOCKED  ${blocker}`));
console.log(blockers.length ? "A production start would be refused." : "A production start would be allowed.");
process.exitCode = blockers.length ? 1 : 0;
