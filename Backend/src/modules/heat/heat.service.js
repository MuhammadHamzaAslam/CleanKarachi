const { weather } = require("../../adapters/weather");
const { httpLogger } = require("../../common/logger/http");
const { DEFAULT_RADIUS_M } = require("../../common/validation/geo.schemas");
const { DEFAULT_LIMIT } = require("../../common/validation/pagination.schemas");
const { getEnv } = require("../../config/env");
const { listNearbyPlaces } = require("../places/place.service");
const { SIMULATED_FEELS_LIKE_C, getAdvice, getHeatLevel } = require("./heat.rules");

const { logger } = httpLogger;

// A weather outage is reported as null, never as an invented temperature.
const readTemperature = async (position) => {
  try {
    return await weather.getApparentTemperature(position);
  } catch (error) {
    logger.warn({ errorName: error?.name }, "Weather is unavailable; heat level is UNKNOWN");
    return null;
  }
};

// Only the server's DEMO_MODE decides (F-HEAT-03). Without it, a requested
// simulation is ignored and the caller gets the real weather.
const isSimulated = (simulate) => simulate !== undefined && getEnv().DEMO_MODE;

const getHeat = async ({ lat, lng, simulate }) => {
  const simulated = isSimulated(simulate);
  const [feelsLikeC, places] = await Promise.all([
    simulated ? SIMULATED_FEELS_LIKE_C[simulate] : readTemperature({ lat, lng }),
    listNearbyPlaces({ lat, lng, radiusM: DEFAULT_RADIUS_M, page: 1, limit: DEFAULT_LIMIT }),
  ]);
  const level = getHeatLevel(feelsLikeC);
  return { level, feelsLikeC, simulated, advice: getAdvice(level), places: places.data };
};

module.exports = { getHeat };
