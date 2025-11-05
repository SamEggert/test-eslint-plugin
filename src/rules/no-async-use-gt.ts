import type { Rule } from "eslint";

/**
 * Rule: no-async-use-gt
 * Detects misuse of `useGT()` (hooks) in async functions
 * Message: "Found useGT() in an async function. Use getGT() instead, or make the function synchronous."
 * Note: useGT() is a hook and must be used in synchronous functions. Use getGT() for async contexts.
 */
const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow useGT() hook in async functions",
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
