# eslint-plugin-example

A basic ESLint plugin template with one example rule, written in TypeScript.

## Installation

Install the plugin locally for development:

```bash
pnpm link --global
```

Or in the project where you want to use it:

```bash
pnpm link eslint-plugin-example --global
```

## Usage

### Step 1: Add to ESLint Config

In your `.eslintrc.js` or `eslint.config.js`:

#### For flat config (ESLint 9+):

```javascript
import example from "eslint-plugin-example";

export default [
  {
    plugins: {
      example: example,
    },
    rules: {
      "example/no-console-log": "warn",
    },
  },
];
```

#### For legacy config (.eslintrc.js):

```javascript
module.exports = {
  plugins: ["example"],
  rules: {
    "example/no-console-log": "warn",
  },
};
```

Or use the recommended config:

```javascript
module.exports = {
  extends: ["plugin:example/recommended"],
};
```

### Step 2: Build the Plugin

```bash
pnpm build
```

### Step 3: Run ESLint

```bash
npx eslint .
```

## Available Rules

### 1. `no-console-log`

Warns when `console.log()` is used. Useful for enforcing logging standards.

```javascript
// ❌ Bad
console.log("Debug message");

// ✅ Good
logger.log("Debug message");
```

### 2. `require-t-wrapper`

Enforces that user-visible strings in JSX are wrapped in the `<T>` component for i18n support. This rule detects:

- JSX text nodes not wrapped in `<T>`
- JSX attributes with translatable strings that should use `gt()` or be wrapped in `<T>`

**Example violations:**

```javascript
// ❌ Bad - string not wrapped in <T>
<p>Welcome to our app</p>
<button>Click me</button>
<input placeholder="Enter your name" />

// ✅ Good - wrapped in <T>
<T>
  <p>Welcome to our app</p>
  <button>Click me</button>
</T>

// ✅ Good - using gt() for attributes
<input placeholder={gt('Enter your name')} />
```

**Skipped attributes** (considered non-translatable):

- `className`, `type`, `href`, `src`, `id`, `name`, `style`, `key`, `ref`, `data-testid`

## Testing the Plugin Locally

This project includes test files to validate the plugin:

```bash
# Build the plugin first
pnpm build

# Run ESLint on test files
pnpm lint
```

Or test directly:

```bash
npx eslint test-file.js test-jsx.tsx
```

**Files included:**

- `test-file.js` — Tests `no-console-log` rule (3 violations)
- `test-file-2.js` — Clean file (no console.log violations)
- `test-jsx.tsx` — Tests `require-t-wrapper` rule (multiple violations)
- `eslint.config.js` — ESLint flat config using the plugin

## Development

Edit rules in `src/rules/` and update exports in `src/index.ts`, then run `pnpm build` to compile TypeScript.

## Publishing to npm

1. Update the package name in `package.json` (follow the naming convention: `eslint-plugin-*`)
2. Run `pnpm build`
3. Run `npm publish`
