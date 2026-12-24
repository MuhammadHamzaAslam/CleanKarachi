const { createCachedWeather } = require("./cached.weather");
const { createOpenMeteoWeather } = require("./open-meteo.weather");

// Contract: getApparentTemperature({ lat, lng }) -> °C, or rejects.
module.exports = { weather: createCachedWeather(createOpenMeteoWeather()) };
