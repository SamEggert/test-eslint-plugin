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
    schema: [
      {
        type: "object",
        properties: {
          asyncFuncNames: {
            type: "array",
            items: { type: "string" },
            default: ["getGT", "getMessages"],
            description:
              "List of async function names to check (e.g., getGT, getMessages)",
          },
        },
      },
    ],
  },

  create(context) {
    const options = context.options[0] || {};
    const asyncFuncNames = options.asyncFuncNames || ["getGT", "getMessages"];
    const asyncFuncAliases = new Set<string>(asyncFuncNames);

    function isAsyncFunc(name: string | undefined): boolean {
      return name !== undefined && asyncFuncAliases.has(name);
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

                if (importedName && localName && asyncFuncNames.includes(importedName)) {
                  asyncFuncAliases.add(localName);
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

            if (importedName && localName && asyncFuncNames.includes(importedName)) {
              asyncFuncAliases.add(localName);
            }
          }
        });
      },

      CallExpression(node: any) {
        if (
          node.callee.type === "Identifier" &&
          isAsyncFunc(node.callee.name)
        ) {
          // Find the parent function
          let parent = context.sourceCode.getAncestors(node).reverse().find((p: any) => {
            return p.type === "FunctionDeclaration" ||
              p.type === "ArrowFunctionExpression" ||
              p.type === "FunctionExpression";
          });

          // Report if in a sync function (or no function)
          if (!parent || !(parent as any).async) {
            context.report({
              node,
              message: `Found ${node.callee.name}() in a synchronous function. Use useGT() instead, or make the function async.`,
            });
          }
        }
      },
    };
  },
};

export default rule;
