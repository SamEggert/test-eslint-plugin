import type { Rule } from "eslint";

/**
 * Rule: no-non-string-literals
 * Ensures translation function arguments are string literals
 * Message: "Found non-string literal ({value}). Change the value to a string literal to ensure this content is translated."
 */
const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow non-string literals in translation functions",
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
