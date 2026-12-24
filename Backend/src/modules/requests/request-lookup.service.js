const { loadPhotos } = require("../media/media.service");
const { Request } = require("./request.model");

// Public parts of requests, for job listings. Never selects the reporter.
const getPublicReports = async (requestIds) => {
  const requests = await Request.find(
    { _id: { $in: requestIds } },
    { description: 1, address: 1, mediaIds: 1 },
  ).lean();
  const photosOf = await loadPhotos(requests.flatMap((request) => request.mediaIds));

  return new Map(
    requests.map(({ _id, description, address, mediaIds }) => [
      String(_id),
      { description, address, photos: photosOf(mediaIds) },
    ]),
  );
};

module.exports = { getPublicReports };
