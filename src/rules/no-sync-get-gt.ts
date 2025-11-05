import type { Rule } from "eslint";

/**
 * Rule: no-sync-get-gt
 * Detects misuse of `getGT()` in synchronous functions
 * Message: "Found getGT() in a synchronous function. Use useGT() instead, or make the function async."
 * Note: getGT() is designed for async contexts. Use useGT() hook for synchronous functions.
 */
const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow getGT() in synchronous functions",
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
