# twd-gea-example

A showcase [Gea](https://github.com/dashersw/gea) + Vite application demonstrating in-browser testing with [TWD (Test While Developing)](https://twd.dev/). This project includes a small todo list application with test coverage using TWD. It follows the same shape as [twd-vue-example](https://github.com/BRIKEV/twd-vue-example).

## About TWD

[TWD (Test While Developing)](https://twd.dev/) is an in-browser testing framework for Vite apps. Tests run inside the real app, and a Service Worker mocks the API so tests do not depend on a backend. This project shows how TWD works with a Gea application.

## Features

- **Gea + TypeScript**: Gea components written in JSX, compiled by `@geajs/vite-plugin`, rendered on the client
- **Gea router**: Home, About and Todos pages with `createRouter`, `RouterView` and `Link` from `@geajs/core`
- **Gea store**: The todo list and the form state live in a `Store`
- **Todo Application**: Todo list with create, read and delete operations against an API
- **TWD Testing**: In-browser tests demonstrating TWD with Gea
- **Mock API Server**: JSON Server for local development

## Project Structure

```
src/
├── views/           # Page components (Home, About, Todos)
├── api/             # API client functions
├── todo-store.ts    # Gea store with the todo list and form state
├── router.ts        # Gea router configuration
├── app.tsx          # Layout with the navigation and the router view
└── twd-tests/       # TWD in-browser tests
    ├── helloWorld.twd.test.ts
    └── todoList.twd.test.ts
```

## Testing with TWD

This project includes TWD tests for:
- **Home Page**: Counter button functionality and page rendering
- **Todo List**: CRUD operations (Create, Read, Delete) with mock API requests

The tests mock `GET /api/todos`, `POST /api/todos` and `DELETE /api/todos/:id` with `twd.mockRequest`, so they pass without the JSON Server running.

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run serve:dev
```

This command runs both the development server and the mock API server in parallel. The app will be available at `http://localhost:5173` and the API at `http://localhost:3001`. The TWD sidebar appears in the dev server, where you can run the tests from the browser.

### Run Tests with TWD

```sh
npx twd-cli run
```

`twd-cli` starts the Vite dev server from `twd.config.json` and runs the tests headlessly.

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Other Commands

- **Type Check**: `npm run type-check` - Run TypeScript type checking
- **Preview**: `npm run preview` - Preview the production build
- **API Server**: `npm run serve` - Run the mock API server only
- **Dev Server**: `npm run dev` - Run the Vite dev server only
- **Lint TWD Tests**: `npm run lint:twd` - Lint the TWD tests with twd-lint
