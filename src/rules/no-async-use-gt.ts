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
    schema: [
      {
        type: "object",
        properties: {
          hookNames: {
            type: "array",
            items: { type: "string" },
            default: ["useGT", "useMessages"],
            description:
              "List of hook names to check (e.g., useGT, useMessages)",
          },
        },
      },
    ],
  },

  create(context) {
    const options = context.options[0] || {};
    const hookNames = options.hookNames || ["useGT", "useMessages"];
    const hookAliases = new Set<string>(hookNames);

    function isHook(name: string | undefined): boolean {
      return name !== undefined && hookAliases.has(name);
    }

    const sourceCode = context.sourceCode;
    if (sourceCode) {
      const ast = sourceCode.ast;
      if (ast && ast.body) {
        ast.body.forEach((node: any) => {
          if (node.type === "ImportDeclaration") {
            node.specifiers?.forEach((specifier: any) => {
              if (specifier.type === "ImportSpecifier") {
                const importedName = specifier.imported?.name;
                const localName = specifier.local?.name;

                if (importedName && localName && hookNames.includes(importedName)) {
                  hookAliases.add(localName);
                }
              }
            });
          }
        });
      }
    }

    return {
      ImportDeclaration(node: any) {
        node.specifiers?.forEach((specifier: any) => {
          if (specifier.type === "ImportSpecifier") {
            const importedName = specifier.imported?.name;
            const localName = specifier.local?.name;

            if (importedName && localName && hookNames.includes(importedName)) {
              hookAliases.add(localName);
            }
          }
        });
      },

      CallExpression(node: any) {
        if (
          node.callee.type === "Identifier" &&
          isHook(node.callee.name)
        ) {
          // Find the parent function
          let parent = context.sourceCode.getAncestors(node).reverse().find((p: any) => {
            return p.type === "FunctionDeclaration" ||
              p.type === "ArrowFunctionExpression" ||
              p.type === "FunctionExpression";
          });

          if (parent && (parent as any).async) {
            context.report({
              node,
              message: `Found ${node.callee.name}() in an async function. Use getGT() instead, or make the function synchronous.`,
            });
          }
        }
      },
    };
  },
};

export default rule;
