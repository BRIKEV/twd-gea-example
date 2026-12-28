import { createRouter } from '@geajs/core'
import HomeView from './views/home-view'
import AboutView from './views/about-view'
import TodosView from './views/todos-view'

export const router = createRouter({
  '/': HomeView,
  '/about': AboutView,
  '/todos': TodosView,
} as const)
