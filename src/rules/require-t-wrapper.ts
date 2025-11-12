import type { Rule } from "eslint";

const rule: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Require string literals and JSX strings to be wrapped in <T> component for i18n",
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
              "List of component names to treat as translation wrappers (e.g., T, GTT, TranslationWrapper)",
          },
        },
      },
    ],
  },
  create(context) {
    const options = context.options[0] || {};
    const componentNamesList = options.componentNames || ["T"];

    // Track imported T components with their aliases
    const tComponentAliases = new Set<string>(componentNamesList);

    function isTComponent(name: string | undefined): boolean {
      return name !== undefined && tComponentAliases.has(name);
    }

    function isInsideTComponent(node: any): boolean {
      let current = node.parent;
      while (current) {
        if (current.type === "JSXElement") {
          const elementName = current.openingElement?.name?.name;
          if (isTComponent(elementName)) {
            return true;
          }
        }
        current = current.parent;
      }
      return false;
    }

    // First pass: collect all T component imports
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

                if (importedName && localName) {
                  if (
                    importedName === "T" ||
                    componentNamesList.includes(importedName)
                  ) {
                    tComponentAliases.add(localName);
                  }
                }
              }
            });
          }
        });
      }
    }

    return {
      ImportDeclaration(node: any) {
        // Also track imports during linting for dynamic updates
        node.specifiers?.forEach((specifier: any) => {
          if (specifier.type === "ImportSpecifier") {
            const importedName = specifier.imported?.name;
            const localName = specifier.local?.name;

            if (importedName && localName) {
              if (
                importedName === "T" ||
                componentNamesList.includes(importedName)
              ) {
                tComponentAliases.add(localName);
              }
            }
          }
        });
      },

      JSXText(node: any) {
        const text = node.value.trim();

        // Skip whitespace-only nodes
        if (!text) return;

        if (!isInsideTComponent(node)) {
          context.report({
            node,
            message: `String literal "${text.substring(0, 40)}${
              text.length > 40 ? "..." : ""
            }" is not wrapped in <T> component. Wrap it for proper i18n support.`,
          });
        }
      },

      JSXAttribute(node: any) {
        const value = node.value;

        // Check if the attribute value is a string literal
        if (value?.type === "Literal" && typeof value.value === "string") {
          const text = value.value;
          const attrName = node.name?.name;

          // Skip attributes inside <T> components - they're already in translation context
          if (isInsideTComponent(node)) {
            return;
          }

          // Skip known non-translatable attributes
          const nonTranslatableAttrs = [
            "className",
            "type",
            "href",
            "src",
            "id",
            "name",
            "style",
            "key",
            "ref",
            "data-testid",
            "aria-label",
            "alt",
            "title",
            "context",
            "slot",
          ];

          if (nonTranslatableAttrs.includes(attrName)) {
            return;
          }

          // Only report if the string is meaningful
          if (text && text.length > 2 && !text.match(/^[a-z0-9\-_./#]*$/i)) {
            context.report({
              node: value,
              message: `JSX attribute "${attrName}" contains translatable string "${text}". Consider using gt() or <T> for i18n.`,
            });
          }
        }
      },
    };
  },
};

export default rule;
