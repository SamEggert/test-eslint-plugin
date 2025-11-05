import React from "react";
import { T } from "gt-next";

// Should trigger violations - unwrapped dynamic content in T

export function DynamicVariable() {
  const username = "John";
  // VIOLATION: variable not wrapped in Var
  return <T>Hello, {username}!</T>;
}

export function DynamicExpression() {
  const count = 5;
  // VIOLATION: expression not wrapped in Var
  return <T>You have {count + 1} items</T>;
}

export function DynamicFunctionCall() {
  const getName = () => "Alice";
  // VIOLATION: function call not wrapped in Var
  return <T>Name: {getName()}</T>;
}

export function DynamicTernary() {
  const isAdmin = true;
  // VIOLATION: ternary conditional not wrapped in Var
  return <T>Role: {isAdmin ? "Admin" : "User"}</T>;
}

export function MultipleUnwrapped() {
  const name = "Bob";
  const age = 30;
  // VIOLATIONS: both variables unwrapped
  return (
    <T>
      <p>Name: {name}, Age: {age}</p>
    </T>
  );
}

export function NestedUnwrapped() {
  const title = "Welcome";
  // VIOLATION: unwrapped in nested element
  return (
    <T>
      <div>
        <h1>{title}</h1>
      </div>
    </T>
  );
}
