const USER_ROLES = Object.freeze({
  CITIZEN: "CITIZEN",
  TEAM_HEAD: "TEAM_HEAD",
  SUPERVISOR: "SUPERVISOR",
  ADMIN: "ADMIN",
});

const USER_STATUSES = Object.freeze({
  INVITED: "INVITED",
  ACTIVE: "ACTIVE",
  SUSPENDED: "SUSPENDED",
});

const USER_LANGUAGES = Object.freeze(["en", "roman-ur"]);
const DEFAULT_LANGUAGE = "roman-ur";

module.exports = { USER_ROLES, USER_STATUSES, USER_LANGUAGES, DEFAULT_LANGUAGE };
