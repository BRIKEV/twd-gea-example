import { Component } from '@geajs/core'

export default class HomeView extends Component {
  count = 0

  increment() {
    this.count++
  }

  template() {
    return (
      <div class="home">
        <h1 class="home-title accent" data-testid="welcome-title">Welcome to TWD</h1>
        <p class="lead">
          Test While Developing: in-browser testing for Vite apps, running inside a Gea app.
        </p>
        <p>
          Get started by reading the{' '}
          <a href="https://twd.dev/" target="_blank" rel="noopener noreferrer">
            documentation
          </a>
          .
        </p>
        <button class="button" click={this.increment} data-testid="counter-button">
          Count is {this.count}
        </button>
      </div>
    )
  }
}
