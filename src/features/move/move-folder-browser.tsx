import { ChevronRight, CloudOff, FolderOpen } from 'lucide-react'

import { useGetNode, useGetNodeChildren } from '@/api/generated'
import type { NodeDto } from '@/api/generated/model'
import { Photo } from '@/components/photo'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { plural } from '@/features/place/node-links'
import { getErrorMessageFromRequest } from '@/lib/request-error'

type MoveFolderBrowserProps = {
  folderId: number
  excludeIds: number[]
  onOpen: (id: number) => void
}

function Thumb({ src, kind }: { src: string | null; kind: NodeDto['kind'] }) {
  return (
    <span className="block size-12 shrink-0 overflow-hidden rounded-lg">
      <Photo src={src} alt="" kind={kind} className="size-full" />
    </span>
  )
}

/** Trilha clicável + lugares e itens que guardam coisas da pasta atual. */
export function MoveFolderBrowser({
  folderId,
  excludeIds,
  onOpen,
}: MoveFolderBrowserProps) {
  const folder = useGetNode(folderId, {
    query: {
      select: (response) =>
        response.status === 200 ? response.data : undefined,
    },
  })
  const children = useGetNodeChildren(
    folderId,
    { onlyContainers: true },
    {
      query: {
        select: (response) =>
          response.status === 200 ? response.data : undefined,
      },
    },
  )

  const trail = folder.data
    ? [
        ...folder.data.path,
        { id: folder.data.id, name: folder.data.name, kind: folder.data.kind },
      ]
    : []
  const rows = (children.data ?? []).filter(
    (node) => !excludeIds.includes(node.id),
  )

  return (
    <div className="space-y-3">
      <nav aria-label="Trilha do destino">
        <ol className="flex items-center gap-1 overflow-x-auto pb-1">
          {trail.map((step, index) => (
            <li key={step.id} className="flex shrink-0 items-center gap-1">
              {index > 0 && (
                <ChevronRight
                  className="size-4 text-muted-foreground"
                  aria-hidden
                />
              )}
              <button
                type="button"
                disabled={step.id === folderId}
                onClick={() => onOpen(step.id)}
                className="min-h-tap rounded-lg px-2 text-sm font-medium text-muted-foreground disabled:text-foreground"
              >
                {step.name}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {children.isPending && (
        <div className="space-y-2" aria-busy="true">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-16 rounded-xl" />
          ))}
        </div>
      )}
      {children.isError && (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <CloudOff className="size-8 text-muted-foreground" aria-hidden />
          <p className="text-sm">
            {getErrorMessageFromRequest(children.error)}
          </p>
          <Button variant="outline" onClick={() => void children.refetch()}>
            Tentar de novo
          </Button>
        </div>
      )}
      {children.data && rows.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted-foreground">
          <FolderOpen className="size-8" aria-hidden />
          Nenhum lugar ou item que guarda coisas aqui. Você pode mover para este
          lugar.
        </div>
      )}
      <ul className="space-y-2">
        {rows.map((node) => (
          <li key={node.id}>
            <button
              type="button"
              onClick={() => onOpen(node.id)}
              className="flex min-h-16 w-full items-center gap-3 rounded-xl border bg-card p-2 text-left"
            >
              <Thumb src={node.thumbUrl} kind={node.kind} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{node.name}</span>
                <span className="block text-sm text-muted-foreground">
                  {node.kind === 'lugar' ? 'Lugar' : 'Item que guarda coisas'} ·{' '}
                  {plural(node.childrenCount, 'item', 'itens')}
                </span>
              </span>
              <ChevronRight
                className="size-5 text-muted-foreground"
                aria-hidden
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export { Thumb as MoveThumb }
