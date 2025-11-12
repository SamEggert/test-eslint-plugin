# eslint-plugin-example

A basic ESLint plugin template with one example rule, written in TypeScript.

## Quick Start (For Yarn Users)

**Fastest way to connect to a yarn project:**

1. **In this plugin repo:** Build and link globally (this repo uses pnpm)

   ```bash
   pnpm build
   pnpm link --global
   ```

2. **In your target yarn repo:** Link the plugin

   ```bash
   yarn link eslint-plugin-example
   ```

3. **Add to your ESLint config** (see Usage section below)

**Note:** Even though this plugin repo uses pnpm, `pnpm link --global` is compatible with `yarn link` in your target repository.

**Alternative:** Use a local path in your target repo's `package.json`:

```json
{
  "devDependencies": {
    "eslint-plugin-example": "file:../path/to/test-eslint-plugin"
  }
}
```

Then run `yarn install` (make sure to build the plugin first with `pnpm build`).

## Installation

There are several ways to connect this ESLint plugin to another repository:

### Method 1: Using Link (Local Development)

**In this plugin repository:**

```bash
# Build the plugin first
pnpm build

# Create a global link (this repo uses pnpm)
pnpm link --global
```

**Note:** This repository is configured to use pnpm (see `packageManager` field), so use `pnpm link --global` here. The global link works with both pnpm and yarn in target repositories.

**In your target repository:**

```bash
# Link to the globally linked package (pnpm)
pnpm link eslint-plugin-example --global

# OR link to the globally linked package (yarn)
yarn link eslint-plugin-example
```

**To unlink later:**

```bash
# In target repository (pnpm)
pnpm unlink eslint-plugin-example

# In target repository (yarn)
yarn unlink eslint-plugin-example

# In plugin repository (optional)
pnpm unlink --global
```

### Method 2: Using Local Path (Direct Dependency)

**In your target repository's `package.json`:**

```json
{
  "devDependencies": {
    "eslint-plugin-example": "file:../path/to/test-eslint-plugin"
  }
}
```

Then install:

```bash
# Using pnpm
pnpm install

# OR using yarn
yarn install
```

**Note:** Make sure to build the plugin (`pnpm build`) in this repository before using it.

### Method 3: Using Git URL (If Repository is on GitHub/GitLab)

**In your target repository's `package.json`:**

```json
{
  "devDependencies": {
    "eslint-plugin-example": "git+https://github.com/your-username/test-eslint-plugin.git"
  }
}
```

Or for a specific branch/tag:

```json
{
  "devDependencies": {
    "eslint-plugin-example": "git+https://github.com/your-username/test-eslint-plugin.git#main"
  }
}
```

Then install:

```bash
# Using pnpm
pnpm install

# OR using yarn
yarn install
```

**Note:** The plugin must be built before publishing/using. Consider adding a `postinstall` script or ensuring the `dist` folder is committed.

### Method 4: Publishing to npm (Production Use)

1. Update the package name in `package.json` (follow the naming convention: `eslint-plugin-*`)
2. Build the plugin: `pnpm build`
3. Publish to npm: `npm publish`

Then in your target repository:

```bash
# Using pnpm
pnpm add -D eslint-plugin-example

# OR using yarn
yarn add -D eslint-plugin-example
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
