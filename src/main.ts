import App from './app'
import '@fontsource/audiowide/latin-400.css'
import '@fontsource/exo-2/latin-400.css'
import '@fontsource/exo-2/latin-600.css'
import './index.css'

const root = document.getElementById('app')

if (!root) {
  throw new Error('App root element not found')
}

const app = new App()
app.render(root)
