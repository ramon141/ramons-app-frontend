import { useState } from 'react'
import { Navigate } from 'react-router'

import { Breadcrumb } from '@/components/breadcrumb'
import { Fab } from '@/components/fab'
import { PageHeader } from '@/components/page-header'
import { EditNodeSheet } from '@/features/edit-node/edit-node-sheet'
import { useBatchCreate } from '@/features/batch-create/use-batch-create'
import { useStatusFlow } from '@/features/status/use-status-flow'
import { useNewItem } from '@/features/node-form/use-new-item'
import { useNewPlace } from '@/features/node-form/use-new-place'
import { NodeChildren } from '@/features/place/node-children'
import { parentHref } from '@/features/place/node-links'
import { PlaceActionsMenu } from '@/features/place/place-actions-menu'
import { PlaceError } from '@/features/place/place-error'
import { useNodeDetail } from '@/features/place/use-place-data'

import { ItemDetails } from './item-details'
import { ItemMainAction } from './item-main-action'
import { ItemSkeleton } from './item-skeleton'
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
  const [editing, setEditing] = useState(false)
  const actions = useItemActions(id, () => setEditing(true))
  const newItem = useNewItem(id)
  const newPlace = useNewPlace(id)
  const batch = useBatchCreate(id)
  const statusFlow = useStatusFlow()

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
          <PlaceActionsMenu
            actions={{ ...actions, ...handlers }}
            status={item.status}
            withMarkOut={false}
            label="Ações do item"
          />
        }
      />
      <Breadcrumb items={trail} className="px-page pb-2" />

      <div className="pt-2">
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
            />
          </section>
        )}
      </div>

      {item.isContainer && (
        <Fab
          onNewPlace={newPlace.open}
          onNewItem={newItem.open}
          onBatchCreate={batch.open}
        />
      )}

      {newItem.node}
      {newPlace.node}
      {batch.node}
      {statusFlow.lendSheet}
      <EditNodeSheet node={item} open={editing} onOpenChange={setEditing} />
    </div>
  )
}
