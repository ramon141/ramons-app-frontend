import { HomePage, ItemPage, PlacePage } from './pages'

/** Baixa o código das telas de início, lugar e item. */
export function preloadNodePages() {
  return Promise.all([
    HomePage.preload(),
    PlacePage.preload(),
    ItemPage.preload(),
  ])
}
