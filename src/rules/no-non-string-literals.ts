import type { Rule } from "eslint";

/**
 * Rule: no-non-string-literals
 * Ensures translation function arguments are string literals
 * Message: "Found non-string literal ({value}). Change the value to a string literal to ensure this content is translated."
 */
const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow non-string literals in translation functions",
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
          if (firstArg) {
            // Valid types are Literal (string) or TemplateLiteral (with or without expressions)
            if (firstArg.type === "Literal" && typeof firstArg.value === "string") {
              return; // Valid
            }
            if (firstArg.type === "TemplateLiteral") {
              return; // Valid (handled separately by no-template-literal-interpolation)
            }

            // Everything else is invalid
            let code = "";
            if (firstArg.type === "Identifier") {
              code = firstArg.name;
            } else if (firstArg.type === "MemberExpression") {
              code = `${firstArg.object.name}.${firstArg.property.name}`;
            } else {
              code = firstArg.type;
            }

            context.report({
              node: firstArg,
              message: `Found non-string literal (${code}). Change the value to a string literal to ensure this content is translated.`,
            });
          }
        }
      },
    };
  },
};

export default rule;
