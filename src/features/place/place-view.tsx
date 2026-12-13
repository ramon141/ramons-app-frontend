import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'

import type { NodeDto } from '@/api/generated/model'
import { Breadcrumb } from '@/components/breadcrumb'
import { Fab } from '@/components/fab'
import { PageHeader } from '@/components/page-header'
import { EditNodeSheet } from '@/features/edit-node/edit-node-sheet'
import { HomeHeader } from '@/features/home/home-header'
import { useBatchCreate } from '@/features/batch-create/use-batch-create'
import { useNewItem } from '@/features/node-form/use-new-item'
import { useNewPlace } from '@/features/node-form/use-new-place'
import { useDeleteFlow } from '@/features/delete/use-delete-flow'
import { useMoveFlow } from '@/features/move/use-move-flow'
import { useStatusFlow } from '@/features/status/use-status-flow'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { cn } from '@/lib/utils'

import { NodeChildren } from './node-children'
import { parentHref, plural } from './node-links'
import { PlaceActionsMenu } from './place-actions-menu'
import { SelectButton } from './select-button'
import { SelectionBar } from './selection-bar'
import { useNodeSelection } from './use-node-selection'
import { PlaceCover } from './place-cover'
import { PlaceError } from './place-error'
import { PlaceSkeleton } from './place-skeleton'
import { usePlaceActions } from './use-place-actions'
import { useNodeDetail, usePlaceChildren } from './use-place-data'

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
  const detail = useNodeDetail(id)
  useDocumentTitle(detail.data?.name)
  const children = usePlaceChildren(id)
  const [editing, setEditing] = useState(false)
  const actions = usePlaceActions(id, () => setEditing(true))
  const newItem = useNewItem(id)
  const newPlace = useNewPlace(id)
  const batch = useBatchCreate(id, detail.data)
  const statusFlow = useStatusFlow()
  const moveFlow = useMoveFlow()
  const navigate = useNavigate()
  // excluir o nó aberto: volta para o pai
  const deleteFlow = useDeleteFlow((ids) => {
    if (!ids.includes(id)) return
    const parent = detail.data ? parentHref(detail.data) : undefined
    navigate(parent ?? '/', { replace: true })
  })
  const selection = useNodeSelection(id)

  if (detail.isPending && Number.isInteger(id) && id > 0) {
    return <PlaceSkeleton />
  }
  if (detail.isError || !detail.data) {
    return (
      <PlaceError
        kind="lugar"
        error={detail.error}
        onRetry={() => void detail.refetch()}
      />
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

  const headerActions = (
    <>
      <SelectButton
        selection={selection}
        hidden={!children.data || children.data.length === 0}
      />
      <PlaceActionsMenu
        actions={{
          ...actions,
          ...statusFlow.handlersFor(place),
          onDelete: () => deleteFlow.open([{ id: place.id, name: place.name }]),
          onMove: () =>
            moveFlow.open([
              {
                id: place.id,
                name: place.name,
                status: place.status,
                parentId: place.parentId,
              },
            ]),
        }}
        isRoot={place.isRoot}
        status={place.status}
      />
    </>
  )

  return (
    <div>
      {place.isRoot ? (
        <HomeHeader actions={headerActions} />
      ) : (
        <PageHeader
          title={place.name}
          subtitle={subtitleOf(children.data, place.childrenCount)}
          back={parentHref(place)}
          actions={headerActions}
          className="rounded-b-3xl bg-gradient-primary py-4 text-primary-foreground shadow-md [&_.text-muted-foreground]:text-primary-foreground/80"
        />
      )}
      {!place.isRoot && <Breadcrumb items={trail} className="px-page pb-2" />}

      <div className={cn('pt-6', selection.active && 'pb-44')}>
        <PlaceCover place={place} />
        <NodeChildren
          id={id}
          onNewPlace={newPlace.open}
          onNewItem={newItem.open}
          selection={selection}
        />
      </div>

      {!selection.active && (
        <Fab
          onNewPlace={newPlace.open}
          onNewItem={newItem.open}
          onBatchCreate={batch.open}
        />
      )}
      <SelectionBar parentId={id} selection={selection} />
      {moveFlow.sheet}
      {deleteFlow.sheet}

      {newItem.node}
      {newPlace.node}
      {batch.node}
      {statusFlow.lendSheet}
      <EditNodeSheet node={place} open={editing} onOpenChange={setEditing} />
    </div>
  )
}
