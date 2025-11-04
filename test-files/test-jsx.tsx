// Test file for the require-t-wrapper rule

import React from "react";
import { T } from "gt-next";
export function BadComponent() {
  return (
    <T>
      <button>
        <T>Click me</T>
      </button>
      <p>Welcome to our app</p>
    </T>
  );
}
