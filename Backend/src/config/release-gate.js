const { execFileSync } = require("node:child_process");
const path = require("node:path");
const { checkProductionConfig } = require("./production-check");

const BACKEND = path.join(__dirname, "../..");
const FULL_COMMIT = /^[0-9a-f]{40}$/;

const git = (directory, ...args) =>
  execFileSync("git", ["-C", directory, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();

// The commit of the running code. A git checkout is believed over RELEASE_COMMIT,
// which is only for hosts that deploy the files without their git history.
const readRelease = (source, directory) => {
  try {
    return {
      commit: git(directory, "rev-parse", "HEAD"),
      changed: git(directory, "status", "--porcelain", "--untracked-files=no", "--", ".") !== "",
    };
  } catch {
    return { commit: source.RELEASE_COMMIT ?? "", changed: false };
  }
};

// Returns why this code may not run in production; an empty list means it may.
// Approval is a setting on the host, so only people who control the host can give
// it, and it names one exact commit, so it never carries over to the next release.
const findReleaseBlockers = (source, { directory = BACKEND } = {}) => {
  const blockers = [...checkProductionConfig(source).problems];
  const { commit, changed } = readRelease(source, directory);

  if (!FULL_COMMIT.test(commit)) {
    blockers.push("The commit is unknown: deploy a git checkout, or set RELEASE_COMMIT to the full commit hash");
  } else if (source.RELEASE_APPROVED_COMMIT !== commit) {
    blockers.push(`Commit ${commit} is not approved: RELEASE_APPROVED_COMMIT must hold exactly this hash`);
  }
  if (changed) {
    blockers.push("Tracked files differ from the commit");
  }
  return blockers;
};

const assertReleaseAllowed = (source, options) => {
  const blockers = findReleaseBlockers(source, options);
  if (blockers.length > 0) {
    throw new Error(`Production start refused:\n- ${blockers.join("\n- ")}`);
  }
};

module.exports = { assertReleaseAllowed, findReleaseBlockers };
