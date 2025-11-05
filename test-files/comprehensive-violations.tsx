/**
 * Comprehensive Test File - All ESLint Rule Violations
 * This file contains various violations that should be caught by the GT ESLint rules
 */

import React from "react";
import { T, Var, useGT, getGT, msg, useMessages, getMessages } from "gt-next";

// ============================================================================
// 1. NO-DYNAMIC-ATTRIBUTES - Dynamic id/context attributes
// ============================================================================

const dynamicIdId = "greeting";
const dynamicContext = "page";

// Should error: dynamic id attribute
export const ComponentWithDynamicId = () => <T id={dynamicIdId}>Hello World</T>;

// Should error: dynamic context attribute
export const ComponentWithDynamicContext = () => (
  <T id="hello" context={dynamicContext}>
    Hello World
  </T>
);

// Should error: template literal id
export const ComponentWithTemplateLiteralId = () => (
  <T id={`greeting-${Math.random()}`}>Hello</T>
);

// Valid: static id
export const ComponentWithStaticId = () => <T id="hello">Hello World</T>;

// Valid: static context
export const ComponentWithStaticContext = () => (
  <T id="hello" context="page">
    Hello World
  </T>
);

// ============================================================================
// 2. NO-NESTED-T - Nested <T> components
// ============================================================================

// Should warn: nested <T> components
export const NestedTComponent = () => (
  <T id="outer">
    Outer text
    <T id="inner">Inner text</T>
  </T>
);

// ============================================================================
// 3. NO-DYNAMIC-IN-T (already exists) - Unwrapped dynamic content
// ============================================================================

const userName = "Alice";
const userAge = 25;

// Should error: unwrapped variable
export const UnwrappedVariable = () => <T id="greeting">Hello {userName}!</T>;

// Should error: unwrapped expression
export const UnwrappedExpression = () => (
  <T id="age">You are {userAge + 1} years old</T>
);

// Valid: wrapped in <Var>
export const WrappedVariable = () => (
  <T id="greeting">
    Hello <Var>{userName}</Var>!
  </T>
);

// ============================================================================
// 4. NO-NON-STATIC-METADATA - Non-static id/context in translation functions
// ============================================================================

const computedId = `id-${Math.random()}`;
const idFromFunction = Math.random().toString();

// Should error: non-static id in metadata
export const NonStaticMetadataInMsg = () => {
  return msg("Hello world", { id: computedId });
};

// Should error: non-static context
export const NonStaticContextInMsg = () => {
  return msg("Hello world", { context: idFromFunction });
};

// Valid: static metadata
export const StaticMetadataInMsg = () => {
  return msg("Hello world", { id: "greeting", context: "page" });
};

// ============================================================================
// 5. NO-TEMPLATE-LITERAL-INTERPOLATION - Template literals with expressions
// ============================================================================

const name = "Bob";
const count = 5;

// Should error: template literal with interpolation
export const TemplateLiteralWithInterpolation = () => {
  return msg(`Hello ${name}!`);
};

// Should error: template literal with expression
export const TemplateLiteralWithExpression = () => {
  return msg(`You have ${count} items`, { id: "item-count" });
};

// Valid: static template literal
export const StaticTemplateLiteral = () => {
  return msg(`Hello there!`);
};

// Valid: string literal
export const StringLiteral = () => {
  return msg("Hello there!");
};

// ============================================================================
// 6. NO-NON-STRING-LITERALS - Non-string literal arguments
// ============================================================================

const translations: Record<string, string> = {
  greeting: "Hello",
};

// Should error: variable instead of string
export const VariableAsArgument = () => {
  return msg(translations.greeting);
};

// Should error: function call result
export const FunctionCallAsArgument = () => {
  return msg(getGreeting());
};

// Should error: identifier
export const IdentifierAsArgument = () => {
  const greeting = "Hello";
  return msg(greeting);
};

// Valid: string literal
export const ValidStringArgument = () => {
  return msg("Hello");
};

function getGreeting(): string {
  return "Hello";
}

// ============================================================================
// 7. NO-ASYNC-USE-GT - useGT in async functions
// ============================================================================

// Should error: useGT in async function
export const AsyncComponentWithUseGT = async () => {
  const gt = useGT();
  return <div>{gt("Hello")}</div>;
};

// Should error: useGT called in async context
export const AsyncFunctionUsingUseGT = async () => {
  const gt = useGT();
  const result = await Promise.resolve("data");
  return gt("Hello");
};

// Valid: useGT in sync function
export const SyncComponentWithUseGT = () => {
  const gt = useGT();
  return <div>{gt("Hello")}</div>;
};

// ============================================================================
// 8. NO-SYNC-GET-GT - getGT in synchronous functions
// ============================================================================

// Should error: getGT in sync function
export const SyncComponentWithGetGT = () => {
  const gt = getGT();
  return gt("Hello");
};

// Should error: getGT in regular function
export function SyncFunctionUsingGetGT() {
  const gt = getGT();
  return gt("Hello");
}

// Valid: getGT in async function
export async function AsyncFunctionUsingGetGT() {
  const gt = await getGT();
  return gt("Hello");
}

// ============================================================================
// 9. PREFER-BRANCH-FOR-TERNARY - Ternary expressions
// ============================================================================

const isLoggedIn = true;
const userRole = "admin";

// Should suggest: ternary in translation function
export const TernaryInTranslation = () => {
  return msg(isLoggedIn ? "Welcome back!" : "Please log in");
};

// Should suggest: ternary in metadata
export const TernaryInMetadata = () => {
  return msg("Hello", { context: userRole === "admin" ? "admin" : "user" });
};

// Should suggest: ternary with useGT
export const TernaryWithUseGT = () => {
  const gt = useGT();
  return gt(isLoggedIn ? "Welcome" : "Login");
};

// ============================================================================
// 10. NO-INVALID-ICU - Invalid ICU strings
// ============================================================================

// Should warn: unmatched braces
export const InvalidIcuUnmatchedBraces = () => {
  return msg("You have {count} items");
};

// Should warn: unclosed brace
export const InvalidIcuUnclosedBrace = () => {
  return msg("Hello {name");
};

// Valid: proper ICU string
export const ValidIcuString = () => {
  return msg("You have {count, plural, one {# item} other {# items}}");
};

// Valid: simple string without placeholders
export const SimpleString = () => {
  return msg("Hello world");
};

// ============================================================================
// 11. NO-EXPOSED-API-KEY - Exposed API keys
// ============================================================================

// Should error: exposed API key in variable
const GT_API_KEY = "sk-1234567890abcdef";

// Should error: exposed API key in object
const config = {
  apiKey: "sk-1234567890abcdef",
  projectId: "project-123",
};

// Should error: exposed API key in JSX
export const ComponentWithExposedKey = () => (
  <div api_key="sk-1234567890abcdef">Content</div>
);

// Valid: API key from environment variable
const API_KEY = process.env.GT_API_KEY;

// ============================================================================
// 12. COMBINED VIOLATIONS
// ============================================================================

// Multiple violations: dynamic id, unwrapped content, and non-static metadata
export const MultipleViolations = () => {
  const id = "dynamic";
  const content = "some text";

  return (
    <>
      <T id={id}>{content}</T>
      {msg(`Hello ${name}`, { id: computedId })}
    </>
  );
};

// Violations in useMessages
export const MessagesHookViolations = () => {
  const messages = useMessages("greeting");
  return msg(messages);
};

// Violations with getMessages
export function GetMessagesViolations() {
  const messages = getMessages("greeting");
  return msg(messages);
}

// ============================================================================
// 13. EDGE CASES
// ============================================================================

// Template literal in JSX expression
export const TemplateLiteralInJsx = () => (
  <T id="template">{`Hello ${name}!`}</T>
);

// Ternary as JSX child
export const TernaryAsChild = () => (
  <T id="ternary">{isLoggedIn ? "Welcome" : "Login"}</T>
);

// Unwrapped member expression
export const UnwrappedMemberExpression = () => (
  <T id="member">{config.projectId}</T>
);

// ============================================================================
// 14. VALID EXAMPLES FOR REFERENCE
// ============================================================================

// All valid examples
export const AllValidExamples = () => {
  return (
    <>
      {/* Valid <T> component */}
      <T id="greeting" context="page">
        Hello <Var>{userName}</Var>!
      </T>

      {/* Valid msg() call */}
      {msg("Hello world", { id: "greeting", context: "page" })}

      {/* Valid useGT in sync component */}
      {useGtExample()}

      {/* Valid getGT in async function */}
      {AsyncGetGtExample()}
    </>
  );
};

function useGtExample() {
  const gt = useGT();
  return gt("Hello");
}

async function AsyncGetGtExample() {
  const gt = await getGT();
  return gt("Hello");
}
