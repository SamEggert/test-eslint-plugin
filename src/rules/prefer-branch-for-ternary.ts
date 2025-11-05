import type { Rule } from "eslint";

/**
 * Rule: prefer-branch-for-ternary
 * Detects ternary expressions that might be better represented with Branch components
 * Message: "Found ternary expression. A Branch component may be more appropriate here."
 * Note: This is a suggestion to improve code readability when handling conditional content in translations
 */
const rule: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Suggest Branch component for ternary expressions in translation context",
      category: "Best Practices",
      recommended: false,
    },
    schema: [
      {
        type: "object",
        properties: {
          translationFuncNames: {
            type: "array",
            items: { type: "string" },
            default: ["msg", "useGT", "getGT", "useMessages", "getMessages"],
            description:
              "List of translation function names to check",
          },
        },
      },
    ],
  },

  create(context) {
    const options = context.options[0] || {};
    const translationFuncNames = options.translationFuncNames || [
      "msg",
      "useGT",
      "getGT",
      "useMessages",
      "getMessages",
    ];
    const funcAliases = new Set<string>(translationFuncNames);

    function isTranslationFunc(name: string | undefined): boolean {
      return name !== undefined && funcAliases.has(name);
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

                if (importedName && localName && translationFuncNames.includes(importedName)) {
                  funcAliases.add(localName);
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

            if (importedName && localName && translationFuncNames.includes(importedName)) {
              funcAliases.add(localName);
            }
          }
        });
      },

      CallExpression(node: any) {
        if (
          node.callee.type === "Identifier" &&
          isTranslationFunc(node.callee.name)
        ) {
          // Check if any argument contains a ternary expression
          node.arguments?.forEach((arg: any) => {
            const containsTernary = (nodeToCheck: any): boolean => {
              if (!nodeToCheck) return false;

              if (nodeToCheck.type === "ConditionalExpression") {
                return true;
              }

              if (nodeToCheck.type === "ObjectExpression") {
                return nodeToCheck.properties?.some((prop: any) =>
                  containsTernary(prop.value)
                );
              }

              if (nodeToCheck.type === "ArrayExpression") {
                return nodeToCheck.elements?.some((elem: any) => containsTernary(elem));
              }

              if (nodeToCheck.type === "LogicalExpression") {
                return (
                  containsTernary(nodeToCheck.left) ||
                  containsTernary(nodeToCheck.right)
                );
              }

              return false;
            };

            if (containsTernary(arg)) {
              context.report({
                node: arg,
                message:
                  "Found ternary expression. A Branch component may be more appropriate here.",
              });
            }
          });
        }
      },
    };
  },
};

export default rule;
