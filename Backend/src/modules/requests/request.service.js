const { Types } = require("mongoose");
const { AppError } = require("../../common/errors/app-error");
const { httpLogger } = require("../../common/logger/http");
const { toGeoPoint } = require("../../common/validation/geo-point.schema");
const { toPage, toSkip } = require("../../common/validation/pagination.schemas");
const { withTransaction } = require("../../database/transaction");
const { createOpenJob, getJobProgress, getJobStatuses } = require("../jobs/job.service");
const { MEDIA_PURPOSES } = require("../media/media.constants");
const { attachMedia, discardMedia, loadPhotos, storePhotos } = require("../media/media.service");
const { Request } = require("./request.model");
const { toRequestDetail, toRequestListItem } = require("./request.serializer");

const { logger } = httpLogger;

const toCreateResult = (request, created) => ({
  created,
  data: { requestId: String(request._id), jobId: String(request.jobId), status: request.status },
});

const findByClientRequestId = (citizenId, clientRequestId) => Request.findOne({ citizenId, clientRequestId });

// Request, job and media links are committed together or not at all.
const saveReport = ({ citizenId, report, media }) =>
  withTransaction(async (session) => {
    const requestId = new Types.ObjectId();
    const { type, category, description, address, clientRequestId } = report;
    const location = toGeoPoint(report);
    const mediaIds = media.map((item) => item._id);

    const job = await createOpenJob({ requestId, kind: type, category, location }, session);
    const [request] = await Request.create(
      [
        {
          _id: requestId,
          citizenId,
          type,
          category,
          description,
          address,
          location,
          mediaIds,
          jobId: job._id,
          clientRequestId,
        },
      ],
      { session },
    );
    await attachMedia({ mediaIds, ownerId: citizenId, attachedTo: requestId }, session);
    return request;
  });

const discardQuietly = async (media) => {
  try {
    await discardMedia(media);
  } catch (error) {
    logger.error({ errorName: error?.name }, "Unattached media records could not be removed");
  }
};

// The database, not the error, decides what happened: a parallel retry may have won
// the unique index, or the commit may have succeeded while its reply was lost.
const recoverFailedSave = async ({ citizenId, report, media, error }) => {
  let saved;
  try {
    saved = await findByClientRequestId(citizenId, report.clientRequestId);
  } catch {
    // Outcome unknown. Keep the photos, because a saved report might use them.
    logger.error("Report outcome could not be checked; its media was kept");
    throw error;
  }

  const ownMediaIds = new Set(media.map((item) => String(item._id)));
  const isOurs = saved?.mediaIds.some((id) => ownMediaIds.has(String(id))) ?? false;
  if (!isOurs) {
    await discardQuietly(media);
  }
  if (!saved) {
    throw error;
  }
  return toCreateResult(saved, isOurs);
};

// Repeating a clientRequestId returns the first report instead of a second one.
const createReport = async ({ citizenId, report, photos }) => {
  const existing = await findByClientRequestId(citizenId, report.clientRequestId);
  if (existing) {
    return toCreateResult(existing, false);
  }

  const media = await storePhotos({ ownerId: citizenId, purpose: MEDIA_PURPOSES.REPORT, buffers: photos });

  try {
    return toCreateResult(await saveReport({ citizenId, report, media }), true);
  } catch (error) {
    return recoverFailedSave({ citizenId, report, media, error });
  }
};

const listMyRequests = async ({ citizenId, query }) => {
  const found = await Request.find({ citizenId })
    .sort({ createdAt: -1, _id: -1 })
    .skip(toSkip(query))
    .limit(query.limit + 1)
    .lean();
  const { items, meta } = toPage(found, query);

  const [jobs, photosOf] = await Promise.all([
    getJobStatuses(items.map((item) => item.jobId)),
    loadPhotos(items.flatMap((item) => item.mediaIds.slice(0, 1))),
  ]);

  return {
    data: items.map((item) =>
      toRequestListItem(item, { job: jobs.get(String(item.jobId)), photos: photosOf(item.mediaIds) }),
    ),
    meta,
  };
};

// The owner is part of the query, so a foreign request looks like a missing one.
const getMyRequest = async ({ citizenId, requestId }) => {
  const request = await Request.findOne({ _id: requestId, citizenId }).lean();
  if (!request) {
    throw new AppError(404, "NOT_FOUND", "Request not found");
  }

  const [job, photosOf] = await Promise.all([getJobProgress(request.jobId), loadPhotos(request.mediaIds)]);
  return toRequestDetail(request, { job, photos: photosOf(request.mediaIds) });
};

module.exports = { createReport, getMyRequest, listMyRequests };
