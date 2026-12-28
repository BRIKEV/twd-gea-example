import { Component } from '@geajs/core'
import todoStore from '../todo-store'

export default class MissionControl extends Component {
  template() {
    return (
      <section class="mission" aria-label="Mission control">
        <div class="mission-top">
          <div class="mission-ring" style={{ '--progress': String(todoStore.progress) } as Record<string, string>}>
            <span class="mission-percent">{todoStore.progress}%</span>
          </div>

          <div class="mission-info">
            <h2 class="accent">Mission control</h2>
            <p class="mission-count">
              {`${todoStore.doneCount} of ${todoStore.todos.length} todos complete`}
            </p>
            <div class="mission-filters" role="group" aria-label="Filter todos">
              <button
                type="button"
                class="mission-filter"
                aria-pressed={todoStore.filter === 'all' ? 'true' : 'false'}
                click={() => todoStore.setFilter('all')}
              >
                All
              </button>
              <button
                type="button"
                class="mission-filter"
                aria-pressed={todoStore.filter === 'active' ? 'true' : 'false'}
                click={() => todoStore.setFilter('active')}
              >
                Active
              </button>
              <button
                type="button"
                class="mission-filter"
                aria-pressed={todoStore.filter === 'done' ? 'true' : 'false'}
                click={() => todoStore.setFilter('done')}
              >
                Done
              </button>
            </div>
          </div>
        </div>

        <div
          class="mission-track"
          role="progressbar"
          aria-label="Todos complete"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={todoStore.progress}
          style={{ '--progress': String(todoStore.progress) } as Record<string, string>}
        >
          <div class="mission-trail"></div>
          <span class="mission-rocket" aria-hidden="true">🚀</span>
          <span class="mission-planet" aria-hidden="true">🪐</span>
        </div>

        {todoStore.error && (
          <p class="mission-error" role="alert">{todoStore.error}</p>
        )}

        {todoStore.progress === 100 && (
          <div class="mission-complete" role="status">
            <span class="mission-burst" aria-hidden="true"></span>
            <strong>Mission complete!</strong> Every todo is done.
          </div>
        )}
      </section>
    )
  }
}
