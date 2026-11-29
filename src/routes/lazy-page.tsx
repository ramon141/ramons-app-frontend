import { lazy } from 'react'
import type { ComponentType } from 'react'

type Loader = () => Promise<{ default: ComponentType }>

/**
 * Como `React.lazy`, mas com `preload()` e sem suspender depois de carregada.
 * O `lazy` puro sempre suspende na primeira renderização, mesmo com o módulo
 * em cache, e o React segura a revelação do conteúdo: a tela nova ficava
 * vazia por ~200 ms durante a transição de rota. Com o módulo pré-carregado
 * (ao tocar num card, ou ao abrir o app), a tela renderiza na hora.
 */
export function lazyPage(loader: Loader) {
  let loaded: ComponentType | null = null
  let pending: ReturnType<Loader> | null = null

  const preload = () =>
    (pending ??= loader().then((module) => {
      loaded = module.default
      return module
    }))

  const Suspending = lazy(preload)

  function Page() {
    const Loaded = loaded
    return Loaded ? <Loaded /> : <Suspending />
  }

  return Object.assign(Page, { preload })
}
