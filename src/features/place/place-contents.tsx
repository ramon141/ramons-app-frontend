import { PackagePlus } from 'lucide-react'

import type { NodeDto } from '@/api/generated/model'
import { EmptyState } from '@/components/empty-state'
import type { NodeCardData } from '@/components/node-card'
import type { NodeSelection } from '@/components/node-selection'
import { NodeGrid } from '@/components/node-grid'
import { Button } from '@/components/ui/button'
import { swipeActionFor } from '@/features/status/swipe-status'
import { NodeStatusMenu } from '@/features/status/node-status-menu'

type PlaceContentsProps = {
  nodes: NodeDto[]
  onNewPlace: () => void
  onNewItem: () => void
  selection?: NodeSelection
}

/** Estável (fora do componente) para a grade memoizada não re-renderizar. */
const renderStatusMenu = (node: NodeCardData) => <NodeStatusMenu node={node} />

function Section({
  title,
  nodes,
  selection,
}: {
  title: string
  nodes: NodeDto[]
  selection?: NodeSelection
}) {
  if (nodes.length === 0) return null
  return (
    <section aria-label={title} className="space-y-3">
      <h2 className="px-page text-sm font-semibold text-muted-foreground">
        {title} · {nodes.length}
      </h2>
      <NodeGrid
        nodes={nodes}
        renderMenu={renderStatusMenu}
        swipeAction={swipeActionFor}
        selection={selection}
      />
    </section>
  )
}

/** Seções "Lugares" e "Itens" (já ordenados pela API) ou o estado vazio. */
export function PlaceContents({
  nodes,
  onNewPlace,
  onNewItem,
  selection,
}: PlaceContentsProps) {
  if (nodes.length === 0) {
    return (
      <EmptyState
        icon={PackagePlus}
        title="Nada guardado aqui ainda"
        description="Cadastre um lugar ou um item para começar a organizar."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={onNewItem}>Novo item</Button>
            <Button variant="outline" onClick={onNewPlace}>
              Novo lugar
            </Button>
          </div>
        }
      />
    )
  }

  return (
    <div className="space-y-section">
      <Section
        title="Lugares"
        nodes={nodes.filter((n) => n.kind === 'lugar')}
        selection={selection}
      />
      <Section
        title="Itens"
        nodes={nodes.filter((n) => n.kind === 'item')}
        selection={selection}
      />
    </div>
  )
}
