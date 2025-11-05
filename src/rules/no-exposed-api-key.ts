import type { Rule } from "eslint";

/**
 * Rule: no-exposed-api-key
 * Detects when an API key is exposed in configuration files
 * Message: "Your API key is exposed! Please remove it from the file and include it as an environment variable."
 */
const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Detect exposed API keys in configuration files",
      category: "Security",
      recommended: true,
    },
  },

  create(context) {
    // TODO: Implement rule logic
    return {};
  },
};

export default rule;
