import { CloudOff } from 'lucide-react'

import type { NodeSelection } from '@/components/node-selection'
import { EmptyState } from '@/components/empty-state'
import { NodeGridSkeleton } from '@/components/node-card-skeleton'
import { Button } from '@/components/ui/button'

import { PlaceContents } from './place-contents'
import { usePlaceChildren } from './use-place-data'

type NodeChildrenProps = {
  id: number
  onNewPlace: () => void
  onNewItem: () => void
  selection?: NodeSelection
}

/** Conteúdo de um lugar ou de um item que guarda coisas (grade + estados). */
export function NodeChildren({
  id,
  onNewPlace,
  onNewItem,
  selection,
}: NodeChildrenProps) {
  const children = usePlaceChildren(id)

  if (children.isPending) {
    return <NodeGridSkeleton />
  }
  if (children.isError) {
    return (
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
    )
  }
  return (
    <PlaceContents
      nodes={children.data ?? []}
      onNewPlace={onNewPlace}
      onNewItem={onNewItem}
      selection={selection}
    />
  )
}
