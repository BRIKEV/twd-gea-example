import { Store } from '@geajs/core'
import { fetchTodos, createTodo, deleteTodo, setTodoDone, type Todo } from './api/todos'

export type TodoFilter = 'all' | 'active' | 'done'

class TodoStore extends Store {
  todos: Todo[] = []
  isLoading = false
  filter: TodoFilter = 'all'
  error = ''

  title = ''
  description = ''
  date = ''

  get doneCount() {
    return this.todos.filter((todo) => todo.done).length
  }

  get progress() {
    return this.todos.length === 0 ? 0 : Math.round((this.doneCount / this.todos.length) * 100)
  }

  get visibleTodos() {
    const { todos, filter } = this
    if (filter === 'active') return todos.filter((todo) => !todo.done)
    if (filter === 'done') return todos.filter((todo) => todo.done)
    return todos
  }

  setFilter(filter: TodoFilter) {
    this.filter = filter
  }

  setTitle(e: Event) {
    this.title = (e.target as HTMLInputElement).value
  }

  setDescription(e: Event) {
    this.description = (e.target as HTMLTextAreaElement).value
  }

  setDate(e: Event) {
    this.date = (e.target as HTMLInputElement).value
  }

  async loadTodos() {
    this.isLoading = true
    this.error = ''
    try {
      this.todos = await fetchTodos()
    } catch (error) {
      console.error('Failed to load todos:', error)
    } finally {
      this.isLoading = false
    }
  }

  async createTodo(e: Event) {
    e.preventDefault()
    if (!this.title || !this.description || !this.date) {
      return
    }

    try {
      await createTodo({
        title: this.title,
        description: this.description,
        date: this.date,
      })
      this.title = ''
      this.description = ''
      this.date = ''
      await this.loadTodos()
    } catch (error) {
      console.error('Failed to create todo:', error)
    }
  }

  async toggleTodo(id: string) {
    const todo = this.todos.find((item) => item.id === id)
    if (!todo) {
      return
    }

    this.error = ''
    try {
      const updated = await setTodoDone(id, !todo.done)
      this.todos = this.todos.map((item) => (item.id === id ? updated : item))
    } catch (error) {
      console.error('Failed to update todo:', error)
      this.error = `Could not update "${todo.title}". Try again.`
    }
  }

  async deleteTodo(id: string) {
    try {
      await deleteTodo(id)
      await this.loadTodos()
    } catch (error) {
      console.error('Failed to delete todo:', error)
    }
  }
}

export default new TodoStore()
