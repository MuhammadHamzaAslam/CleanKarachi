const assert = require("node:assert/strict");
const test = require("node:test");
const { HEAT_LEVELS, SIMULATED_FEELS_LIKE_C, getAdvice, getHeatLevel } = require("../../src/modules/heat/heat.rules");

test("levels change exactly at 38 and 42 degrees", () => {
  for (const [temperature, level] of [
    [-5, "NORMAL"],
    [0, "NORMAL"],
    [37.9, "NORMAL"],
    [37.99, "NORMAL"],
    [38, "CAUTION"],
    [41.9, "CAUTION"],
    [41.99, "CAUTION"],
    [42, "DANGER"],
    [55, "DANGER"],
    [null, "UNKNOWN"],
  ]) {
    assert.equal(getHeatLevel(temperature), level, String(temperature));
  }
});

test("advice uses only the plan's text", () => {
  assert.deepEqual(getAdvice("DANGER"), ["Paani piyen", "Dhoop se bachein"]);
  assert.deepEqual(getAdvice("CAUTION"), ["Paani piyen", "Dhoop se bachein"]);
  assert.deepEqual(getAdvice("NORMAL"), []);
  assert.deepEqual(getAdvice("UNKNOWN"), ["Paani piyen"]);
  assert.deepEqual(Object.keys(HEAT_LEVELS), ["NORMAL", "CAUTION", "DANGER", "UNKNOWN"]);
});

test("changing a returned list does not change the rules", () => {
  getAdvice("DANGER").push("changed");
  assert.equal(getAdvice("DANGER").length, 2);
});

test("every simulated temperature belongs to the level it stands for", () => {
  assert.deepEqual(Object.keys(SIMULATED_FEELS_LIKE_C), ["NORMAL", "CAUTION", "DANGER"]);
  for (const [level, temperature] of Object.entries(SIMULATED_FEELS_LIKE_C)) {
    assert.equal(getHeatLevel(temperature), level);
  }
});
