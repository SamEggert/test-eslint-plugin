import type { Rule } from "eslint";

/**
 * Rule: no-template-literal-interpolation
 * Detects template literals with expressions (quasis) in translation context
 * Message: "Found template literal with quasis ({value}). Change the template literal to a string to ensure this content is translated."
 */
const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow template literals with interpolation in translation functions",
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
