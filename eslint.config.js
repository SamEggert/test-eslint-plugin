import example from "./dist/index.js";
import tsParser from "@typescript-eslint/parser";

export default [
  {
    files: ["test-files/**/*.{ts,tsx}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 2020,
        sourceType: "module",
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        React: "readonly",
        useGT: "readonly",
        T: "readonly",
      },
    },
    plugins: {
      example: example,
    },
    rules: {
      "example/require-t-wrapper": "warn",
      "example/no-nested-t": "error",
      "example/check-message-usage": [
        "warn",
        {
          tsConfigPath: "tsconfig.analysis.json",
        },
      ],
      "example/no-dynamic-in-t": "error",
    },
  },
];
