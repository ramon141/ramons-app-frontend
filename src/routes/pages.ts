import { lazyPage } from './lazy-page'

/** Telas de nó: pré-carregadas para a transição de rota nunca ficar vazia. */
export const HomePage = lazyPage(() => import('@/pages/home'))
export const PlacePage = lazyPage(() => import('@/pages/lugar'))
export const ItemPage = lazyPage(() => import('@/pages/item'))
