import { Component } from '@geajs/core'
import MissionControl from '../components/mission-control'
import todoStore from '../todo-store'

export default class TodosView extends Component {
  created() {
    todoStore.loadTodos()
  }

  template() {
    return (
      <div class="todos">
        <h1 class="todos-title">My Todos</h1>

        <MissionControl />

        <div class="todos-grid">
          <div class="card">
            <h2>Create a New Todo</h2>
            <form submit={todoStore.createTodo} class="form">
              <div class="field">
                <label for="title">Title</label>
                <input
                  id="title"
                  type="text"
                  value={todoStore.title}
                  input={todoStore.setTitle}
                  placeholder="Enter todo title"
                />
              </div>

              <div class="field">
                <label for="description">Description</label>
                <textarea
                  id="description"
                  value={todoStore.description}
                  input={todoStore.setDescription}
                  placeholder="Enter todo description"
                  rows={3}
                ></textarea>
              </div>

              <div class="field">
                <label for="date">Date</label>
                <input
                  id="date"
                  type="date"
                  value={todoStore.date}
                  input={todoStore.setDate}
                />
              </div>

              <button type="submit" class="button button-block">
                Create Todo
              </button>
            </form>
          </div>

          <div class="list">
            <h2>Todo Items</h2>

            {todoStore.isLoading ? (
              <div class="muted center">Loading todos...</div>
            ) : todoStore.todos.length === 0 ? (
              <div class="card center">
                <p class="muted">No todos yet. Create one above!</p>
              </div>
            ) : (
              <div class="list">
                {todoStore.visibleTodos.map((todo) => (
                  <div class={todo.done ? 'card todo todo-done' : 'card todo'} key={todo.id}>
                    <div class="todo-head">
                      <button
                        type="button"
                        role="checkbox"
                        class="todo-check"
                        aria-checked={todo.done ? 'true' : 'false'}
                        aria-label={`Complete ${todo.title}`}
                        click={() => todoStore.toggleTodo(todo.id)}
                      ></button>
                      <h3>{todo.title}</h3>
                      <button class="button button-danger" click={() => todoStore.deleteTodo(todo.id)}>
                        Delete
                      </button>
                    </div>
                    <p class="todo-description">{todo.description}</p>
                    <p class="todo-date">Date: {todo.date}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }
}
