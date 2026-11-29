import { CloudOff, SearchX } from 'lucide-react'

import { useListMoveTargets } from '@/api/generated/nodes/nodes'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getErrorMessageFromRequest } from '@/lib/request-error'

import { MoveThumb } from './move-folder-browser'

const LIMIT = 50

type MoveSearchResultsProps = {
  query: string
  excludeIds: number[]
  onPick: (id: number) => void
}

/** Busca pelo nome: cada resultado mostra o caminho completo. */
export function MoveSearchResults({
  query,
  excludeIds,
  onPick,
}: MoveSearchResultsProps) {
  const results = useListMoveTargets(
    { q: query, excludeIds: excludeIds.join(','), limit: LIMIT },
    {
      query: {
        select: (response) =>
          response.status === 200 ? response.data : undefined,
      },
    },
  )

  if (results.isPending) {
    return (
      <div className="space-y-2" aria-busy="true">
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} className="h-16 rounded-xl" />
        ))}
      </div>
    )
  }
  if (results.isError) {
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <CloudOff className="size-8 text-muted-foreground" aria-hidden />
        <p className="text-sm">{getErrorMessageFromRequest(results.error)}</p>
        <Button variant="outline" onClick={() => void results.refetch()}>
          Tentar de novo
        </Button>
      </div>
    )
  }
  if (!results.data || results.data.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted-foreground">
        <SearchX className="size-8" aria-hidden />
        Nenhum destino com “{query}”.
      </div>
    )
  }

  return (
    <ul aria-label="Destinos encontrados" className="space-y-2">
      {results.data.map((target) => (
        <li key={target.id}>
          <button
            type="button"
            onClick={() => onPick(target.id)}
            className="flex min-h-16 w-full items-center gap-3 rounded-xl border bg-card p-2 text-left"
          >
            <MoveThumb src={target.thumbUrl} kind={target.kind} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{target.name}</span>
              <span className="block truncate text-sm text-muted-foreground">
                {target.path}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
