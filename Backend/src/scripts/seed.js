const { getEnv } = require("../config/env");
const { ensureIndexes } = require("../database/indexes");
const { connectDatabase, disconnectDatabase } = require("../database/mongoose");
const { Place } = require("../modules/places/place.model");
const { insertMissingPlaces } = require("../modules/places/place-seed.service");
const { demoPlaces } = require("./demo-places");

// Checked before connecting, so a refused run never touches a database.
const assertSeedAllowed = ({ NODE_ENV, DEMO_MODE }) => {
  if (NODE_ENV === "production") {
    throw new Error("The demo seed is disabled when NODE_ENV=production");
  }
  if (!DEMO_MODE) {
    throw new Error("The demo seed needs DEMO_MODE=true");
  }
};

const runSeed = async () => {
  assertSeedAllowed(getEnv());
  try {
    await connectDatabase();
    await ensureIndexes([Place]);
    return await insertMissingPlaces(demoPlaces);
  } finally {
    await disconnectDatabase();
  }
};

if (require.main === module) {
  runSeed()
    .then(({ inserted, existing }) => {
      console.log(`Demo places: ${inserted} added, ${existing} already there`);
    })
    .catch((error) => {
      console.error(`Seed failed: ${error.message}`);
      process.exitCode = 1;
    });
}

module.exports = { assertSeedAllowed, runSeed };
