import {
  getGetNodeChildrenQueryOptions,
  getGetNodeQueryOptions,
} from '@/api/generated/nodes/nodes'
import { queryClient } from '@/lib/query-client'
import { preloadNodePages } from '@/routes/preload'

type PrefetchTarget = {
  id: number
  kind: 'lugar' | 'item'
  /** Itens que não guardam coisas não têm filhos para buscar. */
  isContainer?: boolean
}

/**
 * Esquenta o cache do detalhe e dos filhos de um nó (e o código da tela) ao
 * tocar ou passar o mouse num link, para a navegação parecer instantânea.
 * Respeita o `staleTime` do cliente: dado fresco não é buscado de novo.
 * Falhas são ignoradas; a tela de destino mostra o erro se for o caso.
 */
export function prefetchNode({ id, kind, isContainer }: PrefetchTarget) {
  if (!Number.isInteger(id) || id <= 0) return
  void preloadNodePages()
  void queryClient.prefetchQuery(getGetNodeQueryOptions(id))
  if (kind === 'lugar' || isContainer !== false) {
    void queryClient.prefetchQuery(getGetNodeChildrenQueryOptions(id))
  }
}
