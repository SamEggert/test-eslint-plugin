import type { Rule } from "eslint";

const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow unwrapped dynamic content inside <T> components. Dynamic content must be wrapped in <Var> or other Variable/Branching Components.",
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
          variableWrapperNames: {
            type: "array",
            items: { type: "string" },
            default: ["Var"],
            description:
              "List of component names that safely wrap dynamic content (e.g., Var, Variable, Slot)",
          },
        },
      },
    ],
  },

  create(context) {
    const options = context.options[0] || {};
    const componentNames = options.componentNames || ["T"];
    const variableWrapperNames = options.variableWrapperNames || ["Var"];

    // Track imported T components with their aliases
    const tComponentAliases = new Set<string>(componentNames);
    const varComponentAliases = new Set<string>(variableWrapperNames);

    function isTComponent(name: string | undefined): boolean {
      return name !== undefined && tComponentAliases.has(name);
    }

    function isVarComponent(name: string | undefined): boolean {
      return name !== undefined && varComponentAliases.has(name);
    }

    // First pass: collect all imports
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
                  if (componentNames.includes(importedName)) {
                    tComponentAliases.add(localName);
                  }
                  if (variableWrapperNames.includes(importedName)) {
                    varComponentAliases.add(localName);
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
        // Track imports during linting
        node.specifiers?.forEach((specifier: any) => {
          if (specifier.type === "ImportSpecifier") {
            const importedName = specifier.imported?.name;
            const localName = specifier.local?.name;

            if (importedName && localName) {
              if (componentNames.includes(importedName)) {
                tComponentAliases.add(localName);
              }
              if (variableWrapperNames.includes(importedName)) {
                varComponentAliases.add(localName);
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

        // Check all children for unwrapped dynamic content
        const checkChildren = (children: any[], depth: number = 0): void => {
          if (!children) return;

          children.forEach((child: any) => {
            // Check for JSX expressions (dynamic content)
            if (child.type === "JSXExpressionContainer") {
              // Skip empty expressions or comment-only expressions
              if (!child.expression) {
                return;
              }

              // Skip string literals like {'\n'} or {'text'}
              if (
                child.expression.type === "Literal" &&
                typeof child.expression.value === "string"
              ) {
                return;
              }

              // Skip if expression doesn't have a type or is just whitespace/comments
              // (comment-only expressions might not have meaningful type)
              if (!child.expression.type) {
                return;
              }

              // This is unwrapped dynamic content like {variable}
              context.report({
                node: child,
                message: `Dynamic content in <${elementName}> must be wrapped in <Var> or another Variable/Branching Component. Found: {${
                  child.expression.type === "Identifier"
                    ? child.expression.name
                    : "expression"
                }}.`,
              });
            }

            // Recurse into JSX elements to find wrapped dynamic content
            if (child.type === "JSXElement") {
              const childElementName = child.openingElement?.name?.name;

              // If it's a Var component, recurse into it (but don't flag its contents)
              if (isVarComponent(childElementName)) {
                // Don't check inside Var - content there is already wrapped
                return;
              }

              // For other JSX elements, don't recurse - they're separate component contexts
              // Only check direct children and Var/Fragment contents
              return;
            }

            // Also check JSX fragments (recurse into them)
            if (child.type === "JSXFragment") {
              checkChildren(child.children || [], depth + 1);
            }
          });
        };

        checkChildren(node.children || []);
      },
    };
  },
};

export default rule;
