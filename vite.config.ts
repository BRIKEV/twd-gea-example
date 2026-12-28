import { defineConfig } from 'vite'
import { geaPlugin } from '@geajs/vite-plugin'
import { twd } from 'twd-js/vite-plugin'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    geaPlugin(),
    twd({
      testFilePattern: '/**/*.twd.test.ts',
    }),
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
