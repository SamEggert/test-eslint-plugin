import type { Rule } from "eslint";
import { MessageUsageAnalyzer } from "../analyzers/message-usage-analyzer.js";

// Cache analyzer instance and results per project
const analyzerCache = new Map<string, { analyzer: MessageUsageAnalyzer; violations: any[] }>();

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

    // Use a simple cache key (in a real implementation, you might use the project root)
    const cacheKey = "global";

    try {
      // Reuse analyzer from cache or create new one
      let violations: any[];

      if (analyzerCache.has(cacheKey)) {
        violations = analyzerCache.get(cacheKey)!.violations;
      } else {
        // Create new analyzer
        const analyzer = new MessageUsageAnalyzer(tsConfigPath);
        violations = analyzer.analyze();

        // Cache it
        analyzerCache.set(cacheKey, { analyzer, violations });
      }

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
