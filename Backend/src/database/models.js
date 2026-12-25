const { Session } = require("../modules/auth/session.model");
const { History } = require("../modules/history/history.model");
const { Job } = require("../modules/jobs/job.model");
const { Media } = require("../modules/media/media.model");
const { Place } = require("../modules/places/place.model");
const { Request } = require("../modules/requests/request.model");
const { User } = require("../modules/users/user.model");

// Every model whose collection and indexes must exist before traffic is served.
const models = [User, Session, Media, Request, Job, History, Place];

module.exports = { models };
