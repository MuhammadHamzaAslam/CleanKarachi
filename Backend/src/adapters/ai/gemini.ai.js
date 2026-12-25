const { z } = require("zod");
const { getEnv } = require("../../config/env");

const BASE_URL = "https://generativelanguage.googleapis.com";
const TIMEOUT_MS = 15 * 1000; // Plan J4.

const responseSchema = z.object({
  candidates: z
    .array(z.object({ content: z.object({ parts: z.array(z.object({ text: z.string().optional() })).min(1) }) }))
    .min(1),
});

// Read per call, so the server starts and runs without Gemini.
const getCredentials = () => {
  const { GEMINI_API_KEY, GEMINI_MODEL } = getEnv();
  if (!GEMINI_API_KEY || !GEMINI_MODEL) {
    throw new Error("Gemini is not configured");
  }
  return { apiKey: GEMINI_API_KEY, model: GEMINI_MODEL };
};

// Any failure (configuration, network, timeout, HTTP error, blocked or unexpected
// answer) rejects. Errors carry the provider's status, never its message.
const createGeminiAi = ({ baseUrl = BASE_URL, timeoutMs = TIMEOUT_MS } = {}) => ({
  generateJson: async ({ instruction, image, jsonSchema }) => {
    const { apiKey, model } = getCredentials();
    const response = await fetch(`${baseUrl}/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      // In a header, because URLs end up in logs.
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instruction }] },
        contents: [
          {
            role: "user",
            parts: [{ inlineData: { mimeType: image.mimeType, data: image.buffer.toString("base64") } }],
          },
        ],
        generationConfig: { responseMimeType: "application/json", responseJsonSchema: jsonSchema },
      }),
      // Also covers reading the body, not only waiting for headers.
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) {
      await response.body?.cancel();
      throw Object.assign(new Error("Gemini refused the request"), { providerStatus: response.status });
    }

    const { candidates } = responseSchema.parse(await response.json());
    return JSON.parse(candidates[0].content.parts.map((part) => part.text ?? "").join(""));
  },
});

module.exports = { TIMEOUT_MS, createGeminiAi };
