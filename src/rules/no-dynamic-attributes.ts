import type { Rule } from "eslint";

/**
 * Rule: no-dynamic-attributes
 * Validates that `id` and `context` attributes on `<T>` components are static string literals, not dynamic expressions
 * Message: "<T> component has dynamic attribute {attrName} with value: {value}. Change {attrName} to ensure this content is translated."
 */
const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow dynamic id and context attributes on <T> components",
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
