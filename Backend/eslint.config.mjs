import eslint from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["dist/**", "node_modules/**"] },
  eslint.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.node },
    },
    rules: {
      // Express identifies error handlers by their four-argument signature.
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
];
