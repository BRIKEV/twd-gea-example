import { twd, userEvent, screenDom, expect } from "twd-js";
import { describe, it, beforeEach, afterEach } from "twd-js/runner";
import todoStore from "../todo-store";
import missionTodos from "./mocks/missionTodos.json";

const [fuel, course, countdown] = missionTodos;

describe("Mission control", () => {
  beforeEach(async () => {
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
    await twd.mockRequest("getTodoList", {
      method: "GET",
      url: "/api/todos",
      response: missionTodos,
      status: 200,
    });
  });

  afterEach(() => {
    twd.clearRequestMockRules();
  });

  it("should fly the rocket to the planet as todos are completed", async () => {
    await twd.mockRequest("completeCourse", {
      method: "PATCH",
      url: "/api/todos/2",
      response: { ...course, done: true },
      status: 200,
    });
    await twd.mockRequest("completeCountdown", {
      method: "PATCH",
      url: "/api/todos/3",
      response: { ...countdown, done: true },
      status: 200,
    });
    await twd.visit("/todos");
    await twd.waitForRequest("getTodoList");

    const progress = await screenDom.findByRole("progressbar", { name: "Todos complete" });
    await screenDom.findByText("1 of 3 todos complete");
    twd.should(progress, "have.attr", "aria-valuenow", "33");

    await userEvent.click(await screenDom.findByRole("checkbox", { name: "Complete Plot the course" }));
    const rule = await twd.waitForRequest("completeCourse");
    expect(rule.request).to.deep.equal({ done: true });
    await screenDom.findByText("2 of 3 todos complete");
    twd.should(progress, "have.attr", "aria-valuenow", "67");
    expect(screenDom.queryByRole("status")).to.equal(null);

    await userEvent.click(await screenDom.findByRole("checkbox", { name: "Complete Start the countdown" }));
    await twd.waitForRequest("completeCountdown");
    const celebration = await screenDom.findByRole("status");
    twd.should(celebration, "contain.text", "Mission complete!");
    twd.should(progress, "have.attr", "aria-valuenow", "100");
  });

  it("should filter the todos by status", async () => {
    await twd.visit("/todos");
    await twd.waitForRequest("getTodoList");
    await screenDom.findByRole("heading", { name: fuel.title });

    await userEvent.click(await screenDom.findByRole("button", { name: "Active" }));
    await twd.waitFor(() => expect(screenDom.queryByRole("heading", { name: fuel.title })).to.equal(null));
    await screenDom.findByRole("heading", { name: course.title });
    await screenDom.findByRole("heading", { name: countdown.title });

    const doneFilter = await screenDom.findByRole("button", { name: "Done" });
    await userEvent.click(doneFilter);
    await screenDom.findByRole("heading", { name: fuel.title });
    await twd.waitFor(() => expect(screenDom.queryByRole("heading", { name: course.title })).to.equal(null));
    twd.should(doneFilter, "have.attr", "aria-pressed", "true");

    await userEvent.click(await screenDom.findByRole("button", { name: "All" }));
    const checkboxes = await screenDom.findAllByRole("checkbox");
    expect(checkboxes).to.have.length(3);
  });

  it("should keep the todo pending and explain when the update fails", async () => {
    await twd.mockRequest("completeCourse", {
      method: "PATCH",
      url: "/api/todos/2",
      response: null,
      status: 500,
    });
    await twd.visit("/todos");
    await twd.waitForRequest("getTodoList");

    const checkbox = await screenDom.findByRole("checkbox", { name: "Complete Plot the course" });
    await userEvent.click(checkbox);
    await twd.waitForRequest("completeCourse");

    const alert = await screenDom.findByRole("alert");
    twd.should(alert, "have.text", 'Could not update "Plot the course". Try again.');
    twd.should(checkbox, "have.attr", "aria-checked", "false");
    await screenDom.findByText("1 of 3 todos complete");

    // Loading the todos again clears the message
    await twd.visit("/about");
    await twd.visit("/todos");
    await screenDom.findByText("1 of 3 todos complete");
    expect(screenDom.queryByRole("alert")).to.equal(null);
  });
});
