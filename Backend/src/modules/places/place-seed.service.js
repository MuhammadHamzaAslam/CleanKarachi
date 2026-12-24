const { Place } = require("./place.model");

// Inserts places that are missing, by _id. Existing ones are left exactly as they
// are, so repeated, interrupted and parallel runs all end with one copy of each.
const insertMissingPlaces = async (places) => {
  await Promise.all(places.map((place) => new Place(place).validate()));

  const { upsertedCount } = await Place.bulkWrite(
    places.map(({ _id, ...fields }) => ({
      updateOne: { filter: { _id }, update: { $setOnInsert: fields }, upsert: true },
    })),
    { ordered: false },
  );
  return { inserted: upsertedCount, existing: places.length - upsertedCount };
};

module.exports = { insertMissingPlaces };
