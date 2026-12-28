import { defineConfig } from 'vite'
import { geaPlugin } from '@geajs/vite-plugin'
import { twd, removeMockServiceWorker } from 'twd-js/vite-plugin'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    geaPlugin(),
    twd({
      testFilePattern: '/**/*.twd.test.ts',
      search: true,
      pace: true,
    }),
    removeMockServiceWorker(),
  ],
  build: {
    modulePreload: { polyfill: false },
  },
  server: {
    watch: {
      ignored: ['**/data/data.json', '**/data/routes.json'],
    },
  },
})
