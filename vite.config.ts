import { defineConfig } from 'vite'
import { geaPlugin } from '@geajs/vite-plugin'
import { twd, removeMockServiceWorker } from 'twd-js/vite-plugin'
import istanbul from 'vite-plugin-istanbul'

// Only CI is read here, so this avoids adding @types/node to the project.
declare const process: { env: { CI?: string } }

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
    istanbul({
      include: 'src/*',
      exclude: ['node_modules', '**/*.twd.test.{ts,tsx}', '**/twd-tests/**'],
      requireEnv: !process.env.CI,
      extension: ['.ts', '.tsx'],
      checkProd: false, // keeps coverage on with NODE_ENV=production, which dev:ci sets
    }),
  ],
  // Gea's compiler injects this import, so Vite's scan misses it. Found late, it
  // makes a cold dev server (CI) reload the page while TWD's service worker
  // starts, and the worker then never controls the page.
  optimizeDeps: {
    include: ['@geajs/core/compiler-runtime'],
  },
  build: {
    modulePreload: { polyfill: false },
  },
  server: {
    watch: {
      ignored: ['**/data/data.json', '**/data/routes.json'],
    },
  },
})
