import React from "react";
import { T, Var } from "gt-next";

// Correct usage - dynamic content wrapped in Var

export function WrappedVariable() {
  const username = "John";
  // CORRECT: variable wrapped in Var
  return (
    <T>
      Hello, <Var>{username}</Var>!
    </T>
  );
}

export function WrappedExpression() {
  const count = 5;
  // CORRECT: expression wrapped in Var
  return (
    <T>
      You have <Var>{count + 1}</Var> items
    </T>
  );
}

export function WrappedFunctionCall() {
  const getName = () => "Alice";
  // CORRECT: function call wrapped in Var
  return (
    <T>
      Name: <Var>{getName()}</Var>
    </T>
  );
}

export function StaticOnly() {
  // CORRECT: only static content
  return <T>Hello, world!</T>;
}

export function StaticWithComponents() {
  // CORRECT: static content with other components
  return (
    <T>
      <p>Welcome to our application</p>
      <button>Click me</button>
    </T>
  );
}

export function MultipleWrapped() {
  const name = "Bob";
  const age = 30;
  // CORRECT: both variables wrapped
  return (
    <T>
      <p>
        Name: <Var>{name}</Var>, Age: <Var>{age}</Var>
      </p>
    </T>
  );
}

export function NestedWithVar() {
  const title = "Welcome";
  // CORRECT: wrapped in nested element
  return (
    <T>
      <div>
        <h1>
          <Var>{title}</Var>
        </h1>
      </div>
    </T>
  );
}
