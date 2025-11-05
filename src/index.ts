import type { Rule } from "eslint";
import requireTWrapper from "./rules/require-t-wrapper.js";
import noNestedT from "./rules/no-nested-t.js";
import checkMessageUsage from "./rules/check-message-usage.js";
import noDynamicInT from "./rules/no-dynamic-in-t.js";

interface Plugin {
  meta: {
    name: string;
    version: string;
  };
  rules: Record<string, Rule.RuleModule>;
  configs: Record<string, unknown>;
}

const plugin: Plugin = {
  meta: {
    name: "eslint-plugin-example",
    version: "1.0.0",
  },
  rules: {
    "require-t-wrapper": requireTWrapper,
    "no-nested-t": noNestedT,
    "check-message-usage": checkMessageUsage,
    "no-dynamic-in-t": noDynamicInT,
  },
  configs: {
    recommended: {
      plugins: ["example"],
      rules: {
        "example/require-t-wrapper": "warn",
        "example/no-nested-t": "error",
        "example/check-message-usage": "error",
        "example/no-dynamic-in-t": "error",
      },
    },
  },
};

export default plugin;
