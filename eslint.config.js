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
      "example/no-dynamic-attributes": "error",
      "example/no-non-static-metadata": "error",
      "example/no-invalid-icu": "warn",
      "example/no-template-literal-interpolation": "error",
      "example/no-non-string-literals": "error",
      "example/no-async-use-gt": "error",
      "example/no-sync-get-gt": "error",
      "example/prefer-branch-for-ternary": "warn",
      "example/no-exposed-api-key": "error",
    },
  },
];
