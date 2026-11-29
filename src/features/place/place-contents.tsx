import { PackagePlus } from 'lucide-react'

import type { NodeDto } from '@/api/generated/model'
import { EmptyState } from '@/components/empty-state'
import { NodeGrid } from '@/components/node-grid'
import { Button } from '@/components/ui/button'
import { NodeStatusMenu } from '@/features/status/node-status-menu'

type PlaceContentsProps = {
  nodes: NodeDto[]
  onNewPlace: () => void
  onNewItem: () => void
}

function Section({ title, nodes }: { title: string; nodes: NodeDto[] }) {
  if (nodes.length === 0) return null
  return (
    <section aria-label={title} className="space-y-3">
      <h2 className="px-page text-sm font-semibold text-muted-foreground">
        {title} · {nodes.length}
      </h2>
      <NodeGrid
        nodes={nodes}
        renderMenu={(node) => <NodeStatusMenu node={node} />}
      />
    </section>
  )
}

/** Seções "Lugares" e "Itens" (já ordenados pela API) ou o estado vazio. */
export function PlaceContents({
  nodes,
  onNewPlace,
  onNewItem,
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
      />
      <Section title="Itens" nodes={nodes.filter((n) => n.kind === 'item')} />
    </div>
  )
}
