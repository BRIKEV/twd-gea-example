import { Component, Link, RouterView } from '@geajs/core'
import { router } from './router'

export default class App extends Component {
  template() {
    return (
      <div class="page">
        <header class="header">
          <div class="header-inner">
            <div class="brand">TWD Gea Example</div>
            <nav class="nav">
              <Link to="/" exact>Home</Link>
              <Link to="/about">About</Link>
              <Link to="/todos">Todos</Link>
            </nav>
          </div>
        </header>

        <main class="main">
          <RouterView router={router} />
        </main>
      </div>
    )
  }
}
