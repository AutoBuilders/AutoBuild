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
| `npm run production` | Build + preview with production settings |

## Environment Files

| File | Mode | Purpose |
|---|---|---|
| `.env.local-e2e` | `local-e2e` | Local end-to-end testing against a locally running backend and Keycloak |
| `.env.local-with-mock` | `local-with-mock` | Local development with a mocked OpenAPI server (no real backend) |

## ESLint

For type-aware lint rules in production applications, update `eslint.config.js` to extend `tseslint.configs.recommendedTypeChecked` and set `parserOptions.project`:

```js
export default defineConfig([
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
