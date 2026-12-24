const TTL_MS = 10 * 60 * 1000; // Plan I1.
const MAX_ENTRIES = 500;

// About 1 km. Neighbours share an answer, and the provider never receives a
// user's exact position.
const roundToGrid = (value) => Math.round(value * 100) / 100;

const createCachedWeather = (provider, { now = Date.now, maxEntries = MAX_ENTRIES } = {}) => {
  // Holds promises, so parallel requests for one area share a single call.
  const cache = new Map();

  const getApparentTemperature = ({ lat, lng }) => {
    const area = { lat: roundToGrid(lat), lng: roundToGrid(lng) };
    const key = `${area.lat},${area.lng}`;
    const cached = cache.get(key);
    if (cached && cached.expiresAt > now()) {
      return cached.temperature;
    }

    const entry = { temperature: provider.getApparentTemperature(area), expiresAt: now() + TTL_MS };
    cache.delete(key); // Moves a refreshed area to the end of the eviction order.
    cache.set(key, entry);
    if (cache.size > maxEntries) {
      cache.delete(cache.keys().next().value);
    }
    // Failures are not kept: the next request asks the provider again.
    entry.temperature.catch(() => {
      if (cache.get(key) === entry) {
        cache.delete(key);
      }
    });
    return entry.temperature;
  };

  return { getApparentTemperature };
};

module.exports = { TTL_MS, createCachedWeather };
