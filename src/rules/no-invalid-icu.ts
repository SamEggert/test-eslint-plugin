import type { Rule } from "eslint";

/**
 * Rule: no-invalid-icu
 * Validates that ICU format strings are properly formatted
 * Message: "Found invalid ICU string: {value}. Change the value to a valid ICU to ensure this content is translated. Error message: {error}."
 * Note: This warning will become an error in the next major version
 */

// Basic ICU validation - checks for common ICU syntax issues
function isValidIcuString(str: string): { isValid: boolean; error?: string } {
  try {
    // Check for balanced braces
    let braceCount = 0;
    let inEscapeSequence = false;

    for (let i = 0; i < str.length; i++) {
      const char = str[i];
      const prevChar = i > 0 ? str[i - 1] : "";

      // Check for escaped braces
      if (prevChar === "\\" && (char === "{" || char === "}")) {
        continue;
      }

      if (char === "{") {
        braceCount++;
      } else if (char === "}") {
        braceCount--;
      }

      if (braceCount < 0) {
        return { isValid: false, error: "Unmatched closing brace" };
      }
    }

    if (braceCount !== 0) {
      return { isValid: false, error: "Unmatched opening brace" };
    }

    // If string has braces, it should be a valid ICU pattern
    if (str.includes("{")) {
      // Check if it looks like a valid ICU placeholder
      const placeholderRegex = /\{[^}]+\}/g;
      const placeholders = str.match(placeholderRegex) || [];

      for (const placeholder of placeholders) {
        // Should have format like {var}, {var, type, format} etc.
        const content = placeholder.slice(1, -1); // Remove braces
        if (!content || content.trim().length === 0) {
          return { isValid: false, error: "Empty placeholder" };
        }
      }
    }

    return { isValid: true };
  } catch (e) {
    return {
      isValid: false,
      error: e instanceof Error ? e.message : "Unknown error",
    };
  }
}

const rule: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow invalid ICU format strings",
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
            let stringValue = "";

            if (firstArg.type === "StringLiteral") {
              stringValue = firstArg.value;
            } else if (firstArg.type === "TemplateLiteral" && firstArg.expressions.length === 0) {
              stringValue = firstArg.quasis[0].value.raw;
            }

            if (stringValue) {
              const validation = isValidIcuString(stringValue);
              if (!validation.isValid) {
                context.report({
                  node: firstArg,
                  message: `Found invalid ICU string: ${stringValue}. Change the value to a valid ICU to ensure this content is translated. Error message: ${
                    validation.error || "Unknown error"
                  }. (This will become an error in the next major version of the CLI.)`,
                });
              }
            }
          }
        }
      },
    };
  },
};

export default rule;
