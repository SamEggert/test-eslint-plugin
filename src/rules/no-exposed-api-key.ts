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
    schema: [
      {
        type: "object",
        properties: {
          apiKeyPatterns: {
            type: "array",
            items: { type: "string" },
            default: ["GT_API_KEY", "apiKey", "api_key"],
            description:
              "List of patterns to identify API key properties",
          },
        },
      },
    ],
  },

  create(context) {
    const options = context.options[0] || {};
    const apiKeyPatterns = options.apiKeyPatterns || ["GT_API_KEY", "apiKey", "api_key"];

    function looksLikeApiKey(name: string): boolean {
      return apiKeyPatterns.some((pattern: string) =>
        name.toLowerCase().includes(pattern.toLowerCase())
      );
    }

    function isStringLiteral(node: any): boolean {
      return node && (node.type === "StringLiteral" || (node.type === "Literal" && typeof node.value === "string"));
    }

    return {
      // Check for assignments like: const GT_API_KEY = "..."
      AssignmentExpression(node: any) {
        if (
          node.left.type === "Identifier" &&
          looksLikeApiKey(node.left.name) &&
          isStringLiteral(node.right)
        ) {
          context.report({
            node: node.right,
            message: `Your API key is exposed! Please remove it from the file and include it as an environment variable.`,
          });
        }
      },

      // Check for variable declarations like: const GT_API_KEY = "..."
      VariableDeclarator(node: any) {
        if (
          node.id.type === "Identifier" &&
          looksLikeApiKey(node.id.name) &&
          node.init &&
          isStringLiteral(node.init)
        ) {
          context.report({
            node: node.init,
            message: `Your API key is exposed! Please remove it from the file and include it as an environment variable.`,
          });
        }
      },

      // Check for object properties like: { GT_API_KEY: "..." }
      Property(node: any) {
        const key = node.key?.name || node.key?.value;
        if (
          key &&
          looksLikeApiKey(String(key)) &&
          node.value &&
          isStringLiteral(node.value)
        ) {
          context.report({
            node: node.value,
            message: `Your API key is exposed! Please remove it from the file and include it as an environment variable.`,
          });
        }
      },

      // Check for JSX attributes like: <Component apiKey="..." />
      JSXAttribute(node: any) {
        const attrName = node.name?.name;
        if (
          attrName &&
          looksLikeApiKey(attrName) &&
          node.value &&
          isStringLiteral(node.value)
        ) {
          context.report({
            node: node.value,
            message: `Your API key is exposed! Please remove it from the file and include it as an environment variable.`,
          });
        }
      },
    };
  },
};

export default rule;
