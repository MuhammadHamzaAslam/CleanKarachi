const { toLatLng } = require("../../common/validation/geo-point.schema");

// CG-06 list item. `photos` holds only the first photo.
const toRequestListItem = (request, { job, photos }) => ({
  id: String(request._id),
  type: request.type,
  category: request.category,
  address: request.address,
  status: request.status,
  photos: photos.slice(0, 1),
  job: job ? { status: job.status } : null,
  createdAt: request.createdAt,
});

// CG-06 detail. The volunteer's identity is deliberately left out.
const toRequestDetail = (request, { job, photos }) => ({
  id: String(request._id),
  type: request.type,
  category: request.category,
  description: request.description,
  address: request.address,
  location: toLatLng(request.location),
  status: request.status,
  photos,
  recyclables: request.recyclables ?? [],
  rejectionReason: request.rejectionReason ?? null,
  createdAt: request.createdAt,
  job: job ?? null,
});

// CG-13. Neither the reporter nor the description or address is included.
const toDuplicateSuggestion = (request, { job, photo }) => ({
  jobId: String(request.jobId),
  category: request.category,
  distanceM: Math.round(request.distanceM),
  createdAt: request.createdAt,
  status: job.status,
  photoUrl: photo?.url,
});

module.exports = { toDuplicateSuggestion, toRequestDetail, toRequestListItem };
