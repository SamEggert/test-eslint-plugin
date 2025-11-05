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
          // Check first argument
          const firstArg = node.arguments?.[0];
          if (firstArg && firstArg.type === "TemplateLiteral") {
            // Check if template literal has expressions (interpolation)
            if (firstArg.expressions.length > 0) {
              context.report({
                node: firstArg,
                message: `Found template literal with quasis (${firstArg.quasis
                  .map((q: any) => q.value.raw)
                  .join("${...}")}). Change the template literal to a string to ensure this content is translated.`,
              });
            }
          }
        }
      },
    };
  },
};

export default rule;
