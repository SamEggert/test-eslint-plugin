import type { Rule } from "eslint";

/**
 * Rule: no-dynamic-attributes
 * Validates that `id` and `context` attributes on `<T>` components are static string literals, not dynamic expressions
 * Message: "<T> component has dynamic attribute {attrName} with value: {value}. Change {attrName} to ensure this content is translated."
 */
const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow dynamic id and context attributes on <T> components",
      category: "Best Practices",
      recommended: true,
    },
    schema: [
      {
        type: "object",
        properties: {
          componentNames: {
            type: "array",
            items: { type: "string" },
            default: ["T"],
            description:
              "List of T component names to check (e.g., T, GTT, TranslationWrapper)",
          },
        },
      },
    ],
  },

  create(context) {
    const options = context.options[0] || {};
    const componentNames = options.componentNames || ["T"];
    const tComponentAliases = new Set<string>(componentNames);

    function isTComponent(name: string | undefined): boolean {
      return name !== undefined && tComponentAliases.has(name);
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

                if (importedName && localName && componentNames.includes(importedName)) {
                  tComponentAliases.add(localName);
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

            if (importedName && localName && componentNames.includes(importedName)) {
              tComponentAliases.add(localName);
            }
          }
        });
      },

      JSXOpeningElement(node: any) {
        const elementName = node.name?.name;

        if (!isTComponent(elementName)) {
          return;
        }

        // Check for dynamic id and context attributes
        node.attributes?.forEach((attr: any) => {
          if (attr.type === "JSXAttribute") {
            const attrName = attr.name?.name;

            if (attrName === "id" || attrName === "context" || attrName === "$id" || attrName === "$context") {
              // Check if the attribute value is an expression container (dynamic)
              if (attr.value?.type === "JSXExpressionContainer") {
                const expression = attr.value.expression;

                // String literals are static, so they're fine
                if (expression.type === "StringLiteral") {
                  return;
                }

                // Anything else is dynamic
                let code = "";
                if (expression.type === "Identifier") {
                  code = expression.name;
                } else if (expression.type === "TemplateLiteral") {
                  code = "`" + expression.quasis.map((q: any) => q.value.raw).join("${}") + "`";
                } else {
                  code = `{${expression.type}}`;
                }

                context.report({
                  node: attr,
                  message: `<T> component has dynamic attribute ${attrName} with value: ${code}. Change ${attrName} to ensure this content is translated.`,
                });
              }
            }
          }
        });
      },
    };
  },
};

export default rule;
