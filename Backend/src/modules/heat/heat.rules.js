const HEAT_LEVELS = Object.freeze({
  NORMAL: "NORMAL",
  CAUTION: "CAUTION",
  DANGER: "DANGER",
  UNKNOWN: "UNKNOWN",
});

// Plan I1. Demo thresholds, not a medical standard.
const CAUTION_FROM_C = 38;
const DANGER_FROM_C = 42;

// Shown while simulating, always marked simulated. 43 is the plan's example (H8);
// the others are arbitrary values inside their band.
const SIMULATED_FEELS_LIKE_C = Object.freeze({
  [HEAT_LEVELS.NORMAL]: 32,
  [HEAT_LEVELS.CAUTION]: 40,
  [HEAT_LEVELS.DANGER]: 43,
});

// The plan has only these two lines (H8). It shows both for DANGER, asks for one
// general line for UNKNOWN (CG-09), and says nothing about the other levels.
const DRINK_WATER = "Paani piyen";
const AVOID_SUN = "Dhoop se bachein";

const ADVICE = Object.freeze({
  [HEAT_LEVELS.NORMAL]: [],
  [HEAT_LEVELS.CAUTION]: [DRINK_WATER, AVOID_SUN],
  [HEAT_LEVELS.DANGER]: [DRINK_WATER, AVOID_SUN],
  [HEAT_LEVELS.UNKNOWN]: [DRINK_WATER],
});

// null means the temperature is not known.
const getHeatLevel = (feelsLikeC) => {
  if (feelsLikeC === null) return HEAT_LEVELS.UNKNOWN;
  if (feelsLikeC >= DANGER_FROM_C) return HEAT_LEVELS.DANGER;
  if (feelsLikeC >= CAUTION_FROM_C) return HEAT_LEVELS.CAUTION;
  return HEAT_LEVELS.NORMAL;
};

const getAdvice = (level) => [...ADVICE[level]];

module.exports = { HEAT_LEVELS, SIMULATED_FEELS_LIKE_C, getAdvice, getHeatLevel };
