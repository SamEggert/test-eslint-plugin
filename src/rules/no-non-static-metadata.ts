import type { Rule } from "eslint";

/**
 * Rule: no-non-static-metadata
 * Validates that `id` and `context` parameters in translation functions are static expressions
 * Message: "Found non-static expression for attribute {attrName}: {value}. Change \"{attrName}\" to ensure this content is translated."
 */
const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow non-static expressions in translation function metadata",
      category: "Best Practices",
      recommended: true,
    },
  },

  create(context) {
    // TODO: Implement rule logic
    return {};
  },
};

export default rule;
