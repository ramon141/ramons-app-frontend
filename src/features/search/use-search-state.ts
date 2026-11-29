import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'

import type { SearchNodesKind } from '@/api/generated/model'

export type SearchKind = SearchNodesKind | undefined

type Patch = { q?: string; tags?: number[]; kind?: SearchKind }

function parseTags(value: string | null) {
  return (value ?? '')
    .split(',')
    .map(Number)
    .filter((id) => Number.isInteger(id) && id > 0)
}

/** Termo, etiquetas e tipo vivem na URL (`?q=&tags=&tipo=`): o voltar os preserva. */
export function useSearchState() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const tagsParam = params.get('tags')
  const tipo = params.get('tipo')
  const tags = useMemo(() => parseTags(tagsParam), [tagsParam])
  const kind: SearchKind =
    tipo === 'item' || tipo === 'lugar' ? tipo : undefined

  const update = useCallback(
    (patch: Patch) =>
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          const set = (key: string, value: string | undefined) => {
            if (value) next.set(key, value)
            else next.delete(key)
          }
          if (patch.q !== undefined) set('q', patch.q)
          if (patch.tags) set('tags', patch.tags.join(','))
          if ('kind' in patch) set('tipo', patch.kind)
          return next
        },
        { replace: true },
      ),
    [setParams],
  )

  return { q, tags, kind, update }
}
