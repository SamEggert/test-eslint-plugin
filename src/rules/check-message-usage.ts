import type { Rule } from "eslint";
import { MessageUsageAnalyzer } from "../analyzers/message-usage-analyzer.js";

const rule: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Ensures message exports wrapped in msg() are properly used within useMessages() context",
      category: "Best Practices",
      recommended: true,
    },
    schema: [
      {
        type: "object",
        properties: {
          tsConfigPath: {
            type: "string",
            default: "tsconfig.json",
            description: "Path to tsconfig.json file",
          },
        },
      },
    ],
  },

  create(context) {
    const options = context.options[0] || {};
    const tsConfigPath = options.tsConfigPath || "tsconfig.json";
    const filePath = context.filename;
    const sourceCode = context.sourceCode;

    try {
      // Always re-analyze for instant feedback during development
      // (The analysis is fast enough that caching isn't necessary)

      // Pass the current file's in-memory content to the analyzer
      // This ensures we analyze the actual edited code, not stale disk versions
      const overrides = new Map<string, string>();
      overrides.set(filePath, sourceCode.getText());

      const analyzer = new MessageUsageAnalyzer(tsConfigPath, overrides);
      const violations = analyzer.analyze();

      // Report violations for this file
      const fileViolations = violations.filter(
        (v: any) => v.fileName === filePath
      );

      for (const violation of fileViolations) {
        context.report({
          loc: {
            line: violation.line,
            column: violation.column,
          },
          message: violation.message,
          messageId: undefined,
        });
      }

      return {};
    } catch (error) {
      return {};
    }
  },
};

export default rule;
