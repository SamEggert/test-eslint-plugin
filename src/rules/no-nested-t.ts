import type { Rule } from "eslint";

const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow nesting of <T> components from gt-next, gt-react, or gt-react-native",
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
              "List of component names to check for nesting (e.g., T, GTT, TranslationWrapper)",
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

      JSXElement(node: any) {
        const elementName = node.openingElement?.name?.name;

        // Only check if this is a T component
        if (!isTComponent(elementName)) {
          return;
        }

        // Recursively check for nested T components at any depth
        const checkForNestedT = (n: any) => {
          const children = n.children || [];
          children.forEach((child: any) => {
            if (child.type === "JSXElement") {
              const nestedElementName = child.openingElement?.name?.name;
              if (isTComponent(nestedElementName)) {
                context.report({
                  node: child,
                  message: `Nesting of <${nestedElementName}> component inside another <${elementName}> component is not allowed. Remove the inner <${nestedElementName}> wrapper.`,
                });
                // Don't recurse further into the nested T component
                return;
              }
              // Recurse into non-T elements to find nested T components deeper
              checkForNestedT(child);
            }
          });
        };

        checkForNestedT(node);
      },
    };
  },
};

export default rule;
