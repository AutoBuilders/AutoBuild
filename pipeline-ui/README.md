# Pipeline UI

React + TypeScript + Vite frontend for the AutoBuild pipeline service.

## Prerequisites

- Node.js 22 (see [.nvmrc](.nvmrc))
- npm

## Getting Started

> **Prerequisite:** Java must be installed — the API client generator (`openapi-generator-cli`) requires a JVM to run.

```bash
npm install
npm run generate:clean-client-code
```

## Running Locally

| Command | Description |
|---|---|
| `npm run local-e2e` | Vite dev server using `.env.local-e2e` (connects to real local backend + Keycloak) |
| `npm run local-with-mock` | Vite dev server with mocked API (no backend required) |
| `npm run production` | Build + preview with production settings (requires `VITE_IDP=keycloak` and other env vars — set via shell or a `.env` file) |

## Environment Files

| File | Mode | Purpose |
|---|---|---|
| `.env.local-e2e` | `local-e2e` | Local end-to-end testing against a locally running backend and Keycloak |
| `.env.local-with-mock` | `local-with-mock` | Local development with a mocked OpenAPI server (no real backend) |

## ESLint

For type-aware lint rules in production applications, add a typed config entry to `eslint.config.js` alongside the existing rules:

```js
export default defineConfig([
  globalIgnores(["dist", "./src/components/ui/", "./src/gen", "./test"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      "react-refresh/only-export-components": "off",
    },
  },
  // Add this for type-aware linting:
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
])
```
