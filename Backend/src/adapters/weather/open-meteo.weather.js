const { z } = require("zod");

const BASE_URL = "https://api.open-meteo.com";
const TIMEOUT_MS = 5000; // Plan I1.

const responseSchema = z.object({ current: z.object({ apparent_temperature: z.number() }) });

// Any failure (network, timeout, HTTP error, unexpected body) rejects.
const createOpenMeteoWeather = ({ baseUrl = BASE_URL, timeoutMs = TIMEOUT_MS } = {}) => ({
  // "Feels like" temperature in °C, which is Open-Meteo's default unit.
  getApparentTemperature: async ({ lat, lng }) => {
    const query = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lng),
      current: "apparent_temperature",
    });
    // The signal also covers reading the body, not only waiting for headers.
    const response = await fetch(`${baseUrl}/v1/forecast?${query}`, { signal: AbortSignal.timeout(timeoutMs) });
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error(`Weather provider answered ${response.status}`);
    }
    return responseSchema.parse(await response.json()).current.apparent_temperature;
  },
});

module.exports = { TIMEOUT_MS, createOpenMeteoWeather };
