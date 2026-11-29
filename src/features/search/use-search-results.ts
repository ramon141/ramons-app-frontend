import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'

import { searchNodes } from '@/api/generated/search/search'
import type { SearchNodesParams } from '@/api/generated/model'

const PAGE_SIZE = 20

/**
 * Resultados paginados por `offset`. A chave começa com `/search`, então
 * `invalidateSearch` também relê esta lista. Sem termo e sem etiqueta a API
 * responderia 422: a consulta fica desligada.
 */
export function useSearchResults(params: SearchNodesParams) {
  const enabled = !!params.q || !!params.tagIds
  return useInfiniteQuery({
    queryKey: ['/search', 'infinite', params],
    enabled,
    placeholderData: keepPreviousData,
    initialPageParam: 0,
    queryFn: async ({ pageParam, signal }) => {
      const response = await searchNodes(
        { ...params, limit: PAGE_SIZE, offset: pageParam },
        { signal },
      )
      if (response.status !== 200) throw new Error('Resposta inesperada.')
      return response.data
    },
    getNextPageParam: (last) =>
      last.hasMore ? last.offset + last.items.length : undefined,
  })
}
