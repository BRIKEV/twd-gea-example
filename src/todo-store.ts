import { Store } from '@geajs/core'
import { fetchTodos, createTodo, deleteTodo, type Todo } from './api/todos'

class TodoStore extends Store {
  todos: Todo[] = []
  isLoading = false

  title = ''
  description = ''
  date = ''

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
