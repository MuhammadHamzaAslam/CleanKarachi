// Preloaded into the server process by server-process.js. It replaces only the
// outermost edge, the network calls to Cloudinary, Open-Meteo and Gemini, so the real
// adapters, cache and timeout run. The test process controls it over IPC.
const { PassThrough } = require("node:stream");
const { v2: cloudinary } = require("cloudinary");

const state = { weather: { feelsLikeC: 30 }, ai: { mode: "unreachable" }, storageDown: false };
const stored = new Set();
let weatherCalls = 0;

cloudinary.uploader.upload_stream = ({ public_id: publicId }, callback) => {
  const stream = new PassThrough();
  stream.resume();
  stream.on("end", () => {
    if (state.storageDown) {
      callback({ http_code: 503, message: "secret storage detail" });
      return;
    }
    stored.add(publicId);
    callback(undefined, {
      public_id: publicId,
      secure_url: `https://res.cloudinary.com/test/image/upload/${publicId}.jpg`,
    });
  });
  return stream;
};
cloudinary.uploader.destroy = async (publicId) => ({ result: stored.delete(publicId) ? "ok" : "not found" });

const answerAsGemini = ({ mode, items }) => {
  if (mode === "unreachable") throw new TypeError("fetch failed");
  if (mode === "error") return Response.json({ error: { message: "secret ai detail" } }, { status: 503 });
  const text = mode === "malformed" ? "secret ai answer" : JSON.stringify({ items });
  return Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
};

globalThis.fetch = async (url, { signal } = {}) => {
  if (new URL(url).origin === "https://generativelanguage.googleapis.com") {
    return answerAsGemini(state.ai);
  }
  if (new URL(url).origin !== "https://api.open-meteo.com") {
    throw new Error("Unexpected outbound request");
  }
  weatherCalls += 1;
  const { mode, feelsLikeC } = state.weather;
  if (mode === "unreachable") throw new TypeError("fetch failed");
  if (mode === "hang") {
    return new Promise((_resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason));
    });
  }
  if (mode === "error") return Response.json({ error: true, reason: "secret weather detail" }, { status: 500 });
  if (mode === "malformed") return Response.json({ current: { apparent_temperature: "hot" } });
  return Response.json({ current: { apparent_temperature: feelsLikeC } });
};

process.on("message", ({ id, set }) => {
  Object.assign(state, set);
  process.send({ id, storedPhotos: stored.size, weatherCalls });
});
