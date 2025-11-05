import type { Rule } from "eslint";

/**
 * Rule: no-non-static-metadata
 * Validates that `id` and `context` parameters in translation functions are static expressions
 * Message: "Found non-static expression for attribute {attrName}: {value}. Change \"{attrName}\" to ensure this content is translated."
 */
const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow non-static expressions in translation function metadata",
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

    function isStaticExpression(expr: any): boolean {
      if (expr.type === "StringLiteral") return true;
      if (expr.type === "NumericLiteral") return true;
      if (expr.type === "BooleanLiteral") return true;
      if (expr.type === "NullLiteral") return true;
      if (expr.type === "TemplateLiteral" && expr.expressions.length === 0) return true;
      return false;
    }

    function expressionToCode(expr: any): string {
      if (expr.type === "Identifier") return expr.name;
      if (expr.type === "MemberExpression") {
        return `${expr.object.name}.${expr.property.name}`;
      }
      if (expr.type === "CallExpression") {
        return `${expr.callee.name}()`;
      }
      return expr.type;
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
          // Check second argument (options object)
          const optionsArg = node.arguments?.[1];
          if (optionsArg && optionsArg.type === "ObjectExpression") {
            optionsArg.properties?.forEach((prop: any) => {
              if (prop.type === "Property") {
                const attrName = prop.key?.name;

                // Check id and context attributes (also support $id and $context)
                if (
                  attrName === "id" ||
                  attrName === "context" ||
                  attrName === "$id" ||
                  attrName === "$context"
                ) {
                  if (prop.value && !isStaticExpression(prop.value)) {
                    context.report({
                      node: prop.value,
                      message: `Found non-static expression for attribute ${attrName}: ${expressionToCode(
                        prop.value
                      )}. Change "${attrName}" to ensure this content is translated.`,
                    });
                  }
                }
              }
            });
          }
        }
      },
    };
  },
};

export default rule;
