import type { Rule } from "eslint";

/**
 * Rule: no-invalid-icu
 * Validates that ICU format strings are properly formatted
 * Message: "Found invalid ICU string: {value}. Change the value to a valid ICU to ensure this content is translated. Error message: {error}."
 * Note: This warning will become an error in the next major version
 */
const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow invalid ICU format strings",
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
