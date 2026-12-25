const { createGeminiAi } = require("./gemini.ai");

// Contract: generateJson({ instruction, image: { buffer, mimeType }, jsonSchema }) ->
// parsed but unchecked JSON, or rejects. The caller must validate the result.
module.exports = { ai: createGeminiAi() };
