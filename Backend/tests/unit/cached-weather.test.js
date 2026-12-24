const assert = require("node:assert/strict");
const test = require("node:test");
const { TTL_MS, createCachedWeather } = require("../../src/adapters/weather/cached.weather");

const setup = (options) => {
  const state = { time: 0, calls: [], answer: async () => 30 };
  const weather = createCachedWeather(
    { getApparentTemperature: (area) => (state.calls.push(area), state.answer()) },
    { now: () => state.time, ...options },
  );
  return { state, get: (lat, lng = 67.11) => weather.getApparentTemperature({ lat, lng }) };
};

test("reuses an answer for exactly ten minutes", async () => {
  const { state, get } = setup();
  assert.equal(TTL_MS, 600_000);
  await get(24.93);
  state.time = TTL_MS - 1;
  await get(24.93);
  assert.equal(state.calls.length, 1);
  state.time = TTL_MS;
  await get(24.93);
  assert.equal(state.calls.length, 2);
});

test("neighbours share an answer and exact positions stay private", async () => {
  const { state, get } = setup();
  await get(24.931234, 67.111234);
  await get(24.928765, 67.108765);
  assert.deepEqual(state.calls, [{ lat: 24.93, lng: 67.11 }]);
  await get(24.95);
  assert.equal(state.calls.length, 2);
});

test("parallel requests make one provider call", async () => {
  const { state, get } = setup();
  assert.deepEqual(await Promise.all([get(24.93), get(24.93), get(24.93)]), [30, 30, 30]);
  assert.equal(state.calls.length, 1);
});

test("a failure reaches the caller but is not cached", async () => {
  const { state, get } = setup();
  state.answer = async () => {
    throw new Error("down");
  };
  await assert.rejects(() => get(24.93), /down/);
  state.answer = async () => 35;
  assert.equal(await get(24.93), 35);
});

test("the cache size is bounded, oldest first", async () => {
  const { state, get } = setup({ maxEntries: 2 });
  await get(24.1);
  await get(24.2);
  await get(24.3);
  await get(24.3);
  await get(24.2);
  assert.equal(state.calls.length, 3);
  await get(24.1);
  assert.equal(state.calls.length, 4);
});
