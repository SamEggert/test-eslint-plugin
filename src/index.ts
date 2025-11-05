import type { Rule } from "eslint";
import requireTWrapper from "./rules/require-t-wrapper.js";
import noNestedT from "./rules/no-nested-t.js";
import checkMessageUsage from "./rules/check-message-usage.js";
import noDynamicInT from "./rules/no-dynamic-in-t.js";
import noDynamicAttributes from "./rules/no-dynamic-attributes.js";
import noNonStaticMetadata from "./rules/no-non-static-metadata.js";
import noInvalidIcu from "./rules/no-invalid-icu.js";
import noTemplateLiteralInterpolation from "./rules/no-template-literal-interpolation.js";
import noNonStringLiterals from "./rules/no-non-string-literals.js";
import noAsyncUseGt from "./rules/no-async-use-gt.js";
import noSyncGetGt from "./rules/no-sync-get-gt.js";
import preferBranchForTernary from "./rules/prefer-branch-for-ternary.js";
import noExposedApiKey from "./rules/no-exposed-api-key.js";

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
    "no-dynamic-attributes": noDynamicAttributes,
    "no-non-static-metadata": noNonStaticMetadata,
    "no-invalid-icu": noInvalidIcu,
    "no-template-literal-interpolation": noTemplateLiteralInterpolation,
    "no-non-string-literals": noNonStringLiterals,
    "no-async-use-gt": noAsyncUseGt,
    "no-sync-get-gt": noSyncGetGt,
    "prefer-branch-for-ternary": preferBranchForTernary,
    "no-exposed-api-key": noExposedApiKey,
  },
  configs: {
    recommended: {
      plugins: ["example"],
      rules: {
        "example/require-t-wrapper": "warn",
        "example/no-nested-t": "error",
        "example/check-message-usage": "error",
        "example/no-dynamic-in-t": "error",
        "example/no-dynamic-attributes": "error",
        "example/no-non-static-metadata": "error",
        "example/no-invalid-icu": "warn",
        "example/no-template-literal-interpolation": "error",
        "example/no-non-string-literals": "error",
        "example/no-async-use-gt": "error",
        "example/no-sync-get-gt": "error",
        "example/prefer-branch-for-ternary": "warn",
        "example/no-exposed-api-key": "error",
      },
    },
  },
};

export default plugin;
