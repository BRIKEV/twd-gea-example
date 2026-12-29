# TWD + Gea: a mini tutorial

A small todo app built with [Gea](https://geajs.com/) and tested with [TWD (Test While Developing)](https://twd.dev/). Use it to see what TWD gives you, one step at a time.

![TWD sidebar running in-browser tests in a Gea todo app: the rocket reaches the planet as todos are completed, and then all the tests run](docs/twd-sidebar.gif)

Those are real tests, clicking through the real app in the browser. No backend is running: TWD mocks every request.

| Step | What you get |
|---|---|
| [1. Watch tests in the browser](#1-watch-tests-in-the-browser) | A sidebar next to your app that runs tests while you code |
| [2. Read a test](#2-read-a-test) | Mock the API, use the page, check the result |
| [3. Run them headlessly](#3-run-them-headlessly) | The same tests in the terminal, ready for CI |
| [4. Contract testing](#4-contract-testing) | Mocks that cannot drift from your OpenAPI spec |
| [5. Code coverage](#5-code-coverage) | Which lines your tests never reach |
| [6. Video of a test](#6-video-of-a-test) | A clip for whoever reviews your pull request |
| [7. All of it in CI](#7-all-of-it-in-ci) | Two short GitHub Actions workflows |

## Start

```sh
npm install
npm run dev
```

Open <http://localhost:5173>. The TWD sidebar is on the left.

You don't need an API to run the tests. To use the app by hand, run `npm run serve:dev` instead: it also starts a JSON Server on port 3001.

## 1. Watch tests in the browser

In the sidebar:

- Press **Run All**, or the play button next to one test.
- Set **Speed** to 300 or 600 ms to follow each step.
- Click through the log of a test to see every query, event and assertion.

Now edit [`src/twd-tests/missionControl.twd.test.ts`](src/twd-tests/missionControl.twd.test.ts) and save. The page reloads with your change, ready to run again.

All it takes is one plugin in [`vite.config.ts`](vite.config.ts), and it only runs in the dev server:

```ts
twd({
  testFilePattern: '/**/*.twd.test.ts',
  search: true, // filter box
  pace: true, // speed selector
}),
```

## 2. Read a test

Most tests have three parts: mock, act and check. This is a shorter version of the test in the GIF:

```ts
it("should complete a todo", async () => {
  // 1. Mock the API, always before the visit
  await twd.mockRequest("getTodoList", {
    method: "GET",
    url: "/api/todos",
    response: missionTodos,
    status: 200,
  });
  await twd.mockRequest("completeCourse", {
    method: "PATCH",
    url: "/api/todos/2",
    response: { ...course, done: true },
    status: 200,
  });

  // 2. Use the page as a person would
  await twd.visit("/todos");
  await userEvent.click(await screenDom.findByRole("checkbox", { name: "Complete Plot the course" }));

  // 3. Check what was sent and what is on screen
  const rule = await twd.waitForRequest("completeCourse");
  expect(rule.request).to.deep.equal({ done: true });
  await screenDom.findByText("2 of 3 todos complete");
});
```

The queries come from [Testing Library](https://testing-library.com/docs/queries/about/), so they find elements by role, label or text.

`twd.visit` does not reload the page, so the Gea store keeps its state between tests. That is why `beforeEach` resets `todoStore`.

More: [writing tests](https://twd.dev/writing-tests) and [API mocking](https://twd.dev/api-mocking).

## 3. Run them headlessly

```sh
npm run test:ci
```

[`twd-cli`](https://twd.dev/ci-execution) starts the dev server, runs the tests in headless Chrome and stops the server. It writes a report to `.twd/report/index.html`.

Some useful options:

```sh
# Only the tests whose name matches
npx twd-cli run --test "fly the rocket"

# Look for flaky tests: slow down the CPU and repeat
npx twd-cli run --cpu-throttle 6 --repeat 5
```

Lint the tests in seconds, without a browser:

```sh
npm run lint:twd
```

## 4. Contract testing

A mock can be wrong and the test still passes. To avoid that, `twd-cli` checks every mock against [`contracts/todos-3.0.json`](contracts/todos-3.0.json), the OpenAPI spec of the API.

Try it. In `missionControl.twd.test.ts`, change the response of the first `completeCourse` mock:

```diff
- response: { ...course, done: true },
+ response: { ...course, done: "yes", rocket: true },
```

Run `npm run test:ci` again. The test itself still passes, but the run now fails:

```
MOCK ✗ PATCH /todos/{id} (200) — mock "completeCourse"
  → response.rocket: unexpected property "rocket"
  → response.done: expected boolean, got string
```

The setup is in [`twd.config.json`](twd.config.json):

```json
"contracts": [
  {
    "source": "./contracts/todos-3.0.json",
    "baseUrl": "/api",
    "mode": "error",
    "strict": true
  }
]
```

You will also see warnings (⚠) for responses the spec does not describe, such as a 500. They don't fail the run.

More: [contract testing](https://twd.dev/contract-testing).

## 5. Code coverage

`npm run test:ci` also collects coverage. Print it, or open it as a page:

```sh
npm run collect:coverage:text
npm run collect:coverage:html   # then open coverage/index.html
```

If `npm run dev` is still running, stop it first. `twd-cli` would use that server, which has no coverage turned on.

Look at the uncovered lines rather than the total. In `todo-store.ts` they show which error cases have no test yet: a good first one to write yourself.

Branch coverage looks low in the `.tsx` files because it also counts code that Gea's compiler generates.

More: [coverage](https://twd.dev/coverage).

## 6. Video of a test

```sh
npx twd-cli run --record --test "fly the rocket"
```

This needs [ffmpeg](https://ffmpeg.org/) 8 or later. You get one clip per test in `.twd/report/recordings/`, without the sidebar:

![Recording of the test: two todos are completed, the rocket reaches the planet and a "Mission complete!" message appears](docs/mission-control.gif)

The size and speed of the clips are under `record` in `twd.config.json`.

More: [recording](https://twd.dev/recording).

## 7. All of it in CI

| Workflow | When it runs | What it does |
|---|---|---|
| [`twd-tests.yml`](.github/workflows/twd-tests.yml) | Pushes and pull requests to `main` | Lints and runs the tests, comments the contract report on the pull request and prints the coverage |
| [`twd-record.yml`](.github/workflows/twd-record.yml) | A pull request gets the `record` label | Records the tests the branch added and comments a link to the videos |

## Project structure

```
contracts/               # OpenAPI spec the mocks are checked against
src/
├── api/                 # API client
├── components/          # Mission control: progress, filters and celebration
├── views/               # Home, About and Todos pages
├── todo-store.ts        # Gea store with the todos and the form
├── router.ts            # Gea router
└── twd-tests/           # TWD tests and their mocks
twd.config.json          # twd-cli: dev server, contracts, coverage and recording
```

## Other commands

| Command | What it does |
|---|---|
| `npm run build` | Type-checks and builds for production, without TWD or its service worker |
| `npm run preview` | Serves the production build |
| `npm run type-check` | Type-checks the project |
| `npm run serve` | Starts only the JSON Server |

## Learn more

- [TWD documentation](https://twd.dev/)
- [Gea documentation](https://geajs.com/)
- The same idea in other frameworks: [Vue](https://github.com/BRIKEV/twd-vue-example) and [Solid](https://github.com/BRIKEV/twd-solid-example)
