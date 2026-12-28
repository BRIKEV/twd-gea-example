# TWD Project Patterns

## Project Configuration

- **Framework**: Gea (`@geajs/core`) + Vite
- **Vite base path**: /
- **Dev server port**: 5173
- **App URL**: http://localhost:5173
- **Dev command**: npm run dev
- **Default branch**: main
- **Entry point**: src/main.ts
- **Public folder**: public
- **Type-check command**: npm run type-check
- **Test lint**: npm run lint:twd
- **Closing run**: full suite

### Runner Commands

twd-cli drives its own headless browser and starts the app with `npm run dev:ci -- --strictPort` (`webServer` in `twd.config.json`). A dev server that is already up is used and left running.

```bash
# Run all tests
npm run test:ci

# Run specific tests by name (matches "suite > test", case-insensitive; repeatable)
npx twd-cli run --test "should display the todo list"
npx twd-cli run --test "should create" --test "should delete"

# Only the tests this branch added or changed
npx twd-cli run --changed-since origin/main

# Record a run to video (one clip per matched test, needs ffmpeg)
npx twd-cli run --record --test "should display the todo list"

# Lint TWD tests, applying the safe fixes (no dev server needed)
npx twd-lint --fix
```

Every run writes `.twd/report/`: `run.json` (the result), `summary.md` and `index.html`. The folder is replaced on each run.

## Standard Imports

```typescript
import { twd, userEvent, screenDom, expect } from "twd-js";
import { describe, it, beforeEach, afterEach } from "twd-js/runner";
import todoStore from "../todo-store";
```

Tests live in `src/twd-tests/*.twd.test.ts`, with JSON mocks in `src/twd-tests/mocks/`.

## Visit Paths

```typescript
await twd.visit("/");
await twd.visit("/todos");
```

## Standard beforeEach / afterEach

```typescript
beforeEach(() => {
  twd.clearRequestMockRules();
  twd.clearComponentMocks();
  Object.assign(todoStore, {
    todos: [],
    isLoading: false,
    filter: "all",
    error: "",
    title: "",
    description: "",
    date: "",
  });
});

afterEach(() => {
  twd.clearRequestMockRules();
});
```

`todoStore` (`src/todo-store.ts`) is a module-level singleton. `twd.visit(...)` is an SPA navigation with no page reload, so its state survives between tests. Only tests that touch the todos page need the reset. When a field is added to the store, add it here.

## API Service Types

Service/API types are located in: `src/api/`

Read files in this folder to understand endpoint URLs and response shapes when writing mock data.

## Contract Validation

`twd.config.json` validates mocks under `/api` against `contracts/todos-3.0.json` in strict `error` mode: a mock response that does not match the spec fails the run.

## Portals and Dialogs

Use `screenDomGlobal` instead of `screenDom` for elements rendered in portals (modals, dropdowns, tooltips):

```typescript
import { screenDomGlobal } from "twd-js";
const modal = await screenDomGlobal.findByRole("dialog");
```
