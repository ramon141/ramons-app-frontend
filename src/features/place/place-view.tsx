import { CloudOff } from 'lucide-react'
import { Navigate } from 'react-router'

import type { NodeDetailDto, NodeDto } from '@/api/generated/model'
import { Breadcrumb } from '@/components/breadcrumb'
import { EmptyState } from '@/components/empty-state'
import { Fab } from '@/components/fab'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

import { PlaceActionsMenu } from './place-actions-menu'
import { PlaceContents } from './place-contents'
import { PlaceCover } from './place-cover'
import { PlaceError } from './place-error'
import { PlaceSkeleton } from './place-skeleton'
import { usePlaceActions } from './use-place-actions'
import { usePlaceChildren, usePlaceDetail } from './use-place-data'

/** Rota "voltar": o pai imediato (a raiz é `/`). */
function parentHref(place: NodeDetailDto) {
  const parent = place.path.at(-1)
  if (!parent) return undefined
  return place.path.length === 1 ? '/' : `/lugar/${parent.id}`
}

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`
}

function subtitleOf(nodes: NodeDto[] | undefined, fallbackCount: number) {
  if (!nodes) return plural(fallbackCount, 'item', 'itens')
  if (nodes.length === 0) return 'Vazio'
  const places = nodes.filter((node) => node.kind === 'lugar').length
  return [
    places > 0 && plural(places, 'lugar', 'lugares'),
    nodes.length - places > 0 && plural(nodes.length - places, 'item', 'itens'),
  ]
    .filter(Boolean)
    .join(' · ')
}

/** Conteúdo de um lugar; usado em `/` (raiz) e `/lugar/:id`. */
export function PlaceView({ id }: { id: number }) {
  const detail = usePlaceDetail(id)
  const children = usePlaceChildren(id)
  const actions = usePlaceActions(id)

  if (detail.isPending && Number.isInteger(id) && id > 0) {
    return <PlaceSkeleton />
  }
  if (detail.isError || !detail.data) {
    return (
      <PlaceError error={detail.error} onRetry={() => void detail.refetch()} />
    )
  }

  const place = detail.data
  // Um item aberto pela rota de lugar vai para a tela de item
  if (place.kind === 'item')
    return <Navigate to={`/item/${place.id}`} replace />

  const trail = [
    ...place.path,
    { id: place.id, name: place.name, kind: place.kind },
  ]

  return (
    <div className={cn(place.isRoot && 'bg-gradient-soft')}>
      <PageHeader
        title={place.name}
        subtitle={subtitleOf(children.data, place.childrenCount)}
        back={parentHref(place)}
        actions={<PlaceActionsMenu actions={actions} isRoot={place.isRoot} />}
        className="bg-transparent"
      />
      {!place.isRoot && <Breadcrumb items={trail} className="px-page pb-2" />}

      <div className="pt-2">
        <PlaceCover place={place} />

        {children.isPending ? (
          <div className="grid grid-cols-2 gap-3 px-page" aria-busy="true">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="aspect-square rounded-xl" />
            ))}
          </div>
        ) : children.isError ? (
          <EmptyState
            icon={CloudOff}
            title="Não foi possível carregar o conteúdo"
            description={children.error.message}
            action={
              <Button onClick={() => void children.refetch()}>
                Tentar de novo
              </Button>
            }
          />
        ) : (
          <PlaceContents
            nodes={children.data ?? []}
            onNewPlace={actions.onNewPlace}
            onNewItem={actions.onNewItem}
          />
        )}
      </div>

      <Fab
        onNewPlace={actions.onNewPlace}
        onNewItem={actions.onNewItem}
        onBatchCreate={actions.onBatchCreate}
      />
    </div>
  )
}
