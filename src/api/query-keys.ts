import type { QueryKey } from '@tanstack/react-query'

import {
  getCountOutOfPlaceQueryKey,
  getListOutOfPlaceQueryKey,
} from '@/api/generated/status/status'
import type { getNodeChildrenResponse } from '@/api/generated/nodes/nodes'
import { queryClient } from '@/lib/query-client'

/**
 * Invalidação de queries. As chaves geradas pelo Orval são a URL
 * (ex.: ['/nodes/12'], ['/nodes/12/children', params]); o React Query casa
 * por prefixo de array, então cada helper abaixo usa a chave exata ou um
 * predicado sobre o primeiro item.
 */

function startsWithPath(key: QueryKey, path: string) {
  const [first] = key
  return typeof first === 'string' && first.startsWith(path)
}

function invalidateByPath(path: string, skipNodeIds: number[] = []) {
  return queryClient.invalidateQueries({
    predicate: (query) =>
      startsWithPath(query.queryKey, path) &&
      !isNodeQuery(query.queryKey, skipNodeIds),
  })
}

/** `/nodes/{id}` e tudo que começa com `/nodes/{id}/` para algum dos ids. */
function isNodeQuery(key: QueryKey, ids: number[]) {
  const [first] = key
  if (typeof first !== 'string') return false
  return ids.some(
    (id) => first === `/nodes/${id}` || first.startsWith(`/nodes/${id}/`),
  )
}

/** Detalhe (e histórico) de um nó: `/nodes/{id}` e `/nodes/{id}/history`. */
export function invalidateNode(id: number) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: [`/nodes/${id}`] }),
    queryClient.invalidateQueries({ queryKey: [`/nodes/${id}/history`] }),
    queryClient.invalidateQueries({
      queryKey: [`/nodes/${id}/delete-preview`],
    }),
  ])
}

/** Lista de filhos de um lugar (todas as variações de `params`). */
export function invalidateChildren(parentId: number) {
  return queryClient.invalidateQueries({
    queryKey: [`/nodes/${parentId}/children`],
  })
}

/** Contador e lista de "fora do lugar". */
export function invalidateOutOfPlace() {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: getCountOutOfPlaceQueryKey() }),
    queryClient.invalidateQueries({ queryKey: getListOutOfPlaceQueryKey() }),
  ])
}

/** Lista de emprestados / fora de casa. */
export function invalidateLent() {
  return invalidateByPath('/lent')
}

export function invalidateRecent() {
  return invalidateByPath('/recent')
}

export function invalidateSearch() {
  return invalidateByPath('/search')
}

/** Pendências (lugares sem foto / vazios). */
export function invalidatePending() {
  return invalidateByPath('/pending')
}

export function invalidateTags() {
  return invalidateByPath('/tags')
}

/** Destinos do seletor "mover para". */
export function invalidateMoveTargets() {
  return invalidateByPath('/nodes/move-targets')
}

/**
 * Qualquer mudança na árvore (criar, editar, mover, excluir, mudar status,
 * desfazer): relê todos os nós e filhos já em cache, o contador, fora do
 * lugar, emprestados, recentes, busca, pendências e destinos de mover.
 * As etiquetas entram porque `usageCount` muda ao criar/excluir nós.
 * `skipNodeIds`: nós que não existem mais (não devem ser relidos: dariam 404).
 */
export function invalidateAfterTreeChange(skipNodeIds: number[] = []) {
  return Promise.all([
    invalidateByPath('/nodes', skipNodeIds),
    invalidateByPath('/places'),
    invalidateOutOfPlace(),
    invalidateLent(),
    invalidateRecent(),
    invalidateSearch(),
    invalidatePending(),
    invalidateTags(),
  ])
}

/**
 * Criar, renomear, recolorir ou excluir etiqueta: a lista de etiquetas e os
 * nós que as exibem (detalhe, filhos, busca, recentes não exibem etiquetas).
 */
export function invalidateAfterTagChange() {
  return Promise.all([
    invalidateTags(),
    invalidateByPath('/nodes'),
    invalidateSearch(),
  ])
}

/** Tira os nós excluídos das listas de filhos em cache: o card sai na hora. */
export function removeFromChildrenCache(ids: number[]) {
  queryClient.setQueriesData<getNodeChildrenResponse>(
    {
      predicate: (query) => {
        const [first] = query.queryKey
        return (
          typeof first === 'string' && /^\/nodes\/\d+\/children$/.test(first)
        )
      },
    },
    (cached) =>
      cached?.status === 200
        ? { ...cached, data: cached.data.filter((n) => !ids.includes(n.id)) }
        : cached,
  )
}
