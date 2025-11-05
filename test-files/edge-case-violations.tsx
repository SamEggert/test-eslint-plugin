import React from "react";
import { msg } from "gt-next";

// ============================================================================
// NO-INVALID-ICU - Invalid ICU strings
// ============================================================================

// Should warn: unmatched closing brace
export const InvalidIcuUnmatchedClosing = () => {
  return msg("You have } items");
};

// Should warn: unmatched opening brace
export const InvalidIcuUnmatchedOpening = () => {
  return msg("You have { items");
};

// ============================================================================
// NO-EXPOSED-API-KEY - API keys
// ============================================================================

// Should error: exposed API key in variable declaration
const GT_API_KEY = "sk-1234567890abcdef";

// Should error: exposed API key in object property
const config = {
  apiKey: "sk-test-key-abc123",
};

// Should error: exposed api_key in object
const settings = {
  api_key: "test-api-key-123",
};
