const { AppError } = require("../../common/errors/app-error");
const { toGeoPoint } = require("../../common/validation/geo-point.schema");
const { toPage, toSkip } = require("../../common/validation/pagination.schemas");
const { Place } = require("./place.model");
const { toAdminPlace } = require("./place.serializer");

const notFound = () => new AppError(404, "NOT_FOUND", "Place not found");

// Newest first. Inactive places are included, so that they can be switched on again.
const listPlaces = async ({ type, ...query }) => {
  const found = await Place.find(type ? { type } : {})
    .sort({ _id: -1 })
    .skip(toSkip(query))
    .limit(query.limit + 1)
    .lean();
  const { items, meta } = toPage(found, query);
  return { data: items.map(toAdminPlace), meta };
};

const createPlace = async ({ address, location, ...fields }) =>
  toAdminPlace(await Place.create({ ...fields, address: address || undefined, location: toGeoPoint(location) }));

// One atomic update of only the given fields, so parallel edits of different fields
// both survive, and a place deleted in the meantime is not brought back.
const updatePlace = async (id, { address, location, ...fields }) => {
  const set = { ...fields, ...(location ? { location: toGeoPoint(location) } : {}), ...(address ? { address } : {}) };
  const removesAddress = address === null || address === "";
  const place = await Place.findByIdAndUpdate(
    id,
    { $set: set, ...(removesAddress ? { $unset: { address: 1 } } : {}) },
    { returnDocument: "after", runValidators: true },
  );
  if (!place) {
    throw notFound();
  }
  return toAdminPlace(place);
};

// Permanent. To hide a place for a while, set isActive to false instead.
const deletePlace = async (id) => {
  const { deletedCount } = await Place.deleteOne({ _id: id });
  if (deletedCount === 0) {
    throw notFound();
  }
};

module.exports = { createPlace, deletePlace, listPlaces, updatePlace };
