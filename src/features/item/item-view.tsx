import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'

import { Breadcrumb } from '@/components/breadcrumb'
import { Fab } from '@/components/fab'
import { PageHeader } from '@/components/page-header'
import { EditNodeSheet } from '@/features/edit-node/edit-node-sheet'
import { useBatchCreate } from '@/features/batch-create/use-batch-create'
import { useDeleteFlow } from '@/features/delete/use-delete-flow'
import { useMoveFlow } from '@/features/move/use-move-flow'
import { useStatusFlow } from '@/features/status/use-status-flow'
import { useNewItem } from '@/features/node-form/use-new-item'
import { useNewPlace } from '@/features/node-form/use-new-place'
import { NodeChildren } from '@/features/place/node-children'
import { parentHref } from '@/features/place/node-links'
import { PlaceActionsMenu } from '@/features/place/place-actions-menu'
import { PlaceError } from '@/features/place/place-error'
import {
  useNodeDetail,
  usePlaceChildren,
} from '@/features/place/use-place-data'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { cn } from '@/lib/utils'

import { ItemDetails } from './item-details'
import { ItemMainAction } from './item-main-action'
import { ItemSkeleton } from './item-skeleton'
import { SelectButton } from '@/features/place/select-button'
import { SelectionBar } from '@/features/place/selection-bar'
import { useNodeSelection } from '@/features/place/use-node-selection'
import { useItemActions } from './use-item-actions'

/**
 * Tela de um item. Decisão: se o item guarda coisas, o conteúdo aparece como
 * uma seção abaixo dos detalhes (mesma tela, sem abas). Assim a navegação
 * segue como pastas: lugar → `/lugar/:id`, item → `/item/:id` (que, se
 * guardar coisas, mostra o próprio conteúdo), reaproveitando `NodeChildren`
 * e a grade da tela de lugar. Abas esconderiam o conteúdo atrás de um toque
 * extra e dividiriam a atenção num item que quase sempre é só um objeto.
 */
export function ItemView({ id }: { id: number }) {
  const detail = useNodeDetail(id)
  useDocumentTitle(detail.data?.name)
  const [editing, setEditing] = useState(false)
  const actions = useItemActions(id, () => setEditing(true))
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
  const children = usePlaceChildren(id)

  if (detail.isPending && Number.isInteger(id) && id > 0) {
    return <ItemSkeleton />
  }
  if (detail.isError || !detail.data) {
    return (
      <PlaceError
        kind="item"
        error={detail.error}
        onRetry={() => void detail.refetch()}
      />
    )
  }

  const item = detail.data
  if (item.kind === 'lugar') {
    return <Navigate to={item.isRoot ? '/' : `/lugar/${item.id}`} replace />
  }

  const handlers = statusFlow.handlersFor(item)
  const trail = [
    ...item.path,
    { id: item.id, name: item.name, kind: item.kind },
  ]

  return (
    <div>
      <PageHeader
        title={item.name}
        back={parentHref(item)}
        actions={
          <>
            <SelectButton
              selection={selection}
              hidden={
                !item.isContainer ||
                !children.data ||
                children.data.length === 0
              }
            />
            <PlaceActionsMenu
              actions={{
                ...actions,
                ...handlers,
                onDelete: () =>
                  deleteFlow.open([{ id: item.id, name: item.name }]),
                onMove: () =>
                  moveFlow.open([
                    {
                      id: item.id,
                      name: item.name,
                      status: item.status,
                      parentId: item.parentId,
                    },
                  ]),
              }}
              status={item.status}
              withMarkOut={false}
              label="Ações do item"
            />
          </>
        }
      />
      <Breadcrumb items={trail} className="px-page pb-2" />

      <div className={cn('pt-2', selection.active && 'pb-44')}>
        <ItemDetails
          item={item}
          action={<ItemMainAction status={item.status} actions={handlers} />}
        />
        {item.isContainer && (
          <section aria-label="Conteúdo do item" className="space-y-3">
            <NodeChildren
              id={id}
              onNewPlace={newPlace.open}
              onNewItem={newItem.open}
              selection={selection}
            />
          </section>
        )}
      </div>

      {item.isContainer && !selection.active && (
        <Fab
          onNewPlace={newPlace.open}
          onNewItem={newItem.open}
          onBatchCreate={batch.open}
        />
      )}

      {item.isContainer && <SelectionBar parentId={id} selection={selection} />}
      {moveFlow.sheet}
      {deleteFlow.sheet}
      {newItem.node}
      {newPlace.node}
      {batch.node}
      {statusFlow.lendSheet}
      <EditNodeSheet node={item} open={editing} onOpenChange={setEditing} />
    </div>
  )
}
