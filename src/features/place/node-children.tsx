import { CloudOff } from 'lucide-react'

import type { NodeSelection } from '@/components/node-selection'
import { EmptyState } from '@/components/empty-state'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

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
    return (
      <div className="grid grid-cols-2 gap-3 px-page" aria-busy="true">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="aspect-square rounded-xl" />
        ))}
      </div>
    )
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
