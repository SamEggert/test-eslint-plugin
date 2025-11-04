// Test file for the require-t-wrapper rule

import React from "react";
import { T as GTT } from "gt-next";

export function BadComponent() {
  return (
    <div>
      <GTT>
        Hi there! Hi
        <p>This is a hardcoded string</p>
        <h1>Welcome to our app</h1>
        <button>
          <GTT>Click me</GTT>
        </button>
        <div title="Tooltip text">Content</div>
        <GTT>Nested component</GTT>
      </GTT>
      <GTT>What is going on?</GTT>
    </div>
  );
}
