import { ChevronDown, FolderTree } from 'lucide-react'
import { useState } from 'react'

import type { NodeRefDto } from '@/api/generated/model'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

import type { CreatedContainer, ParentChoice } from './batch-entry'
import { BatchTreeNode } from './batch-tree-node'

type BatchParentTreeProps = {
  /** Lugar/item onde o cadastro foi aberto, com o caminho desde a Casa. */
  place: { id: number; name: string; path: NodeRefDto[] }
  /** Caixas cadastradas nesta sessão (ainda não estão no cache da API). */
  created: CreatedContainer[]
  value: ParentChoice
  onChange: (choice: ParentChoice) => void
}

/**
 * "Guardar dentro de" como árvore que abre e fecha: Casa → lugares → caixas.
 * Começa fechada, mostrando o destino escolhido; ao abrir, já vem expandida
 * até o lugar onde o cadastro foi aberto (o padrão).
 */
export function BatchParentTree({
  place,
  created,
  value,
  onChange,
}: BatchParentTreeProps) {
  const [open, setOpen] = useState(false)
  const root = place.path[0] ?? { id: place.id, name: place.name }
  const selectedId = value.nodeId ?? place.id
  const selectedName = value.name ?? place.name

  return (
    <div className="space-y-2">
      <Label id="batch-parent-label">Guardar dentro de</Label>
      <button
        type="button"
        aria-expanded={open}
        aria-labelledby="batch-parent-label batch-parent-value"
        onClick={() => setOpen((current) => !current)}
        className="flex min-h-tap w-full items-center gap-2 rounded-xl border bg-card px-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <FolderTree
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden
        />
        <span id="batch-parent-value" className="min-w-0 flex-1 truncate">
          {selectedName}
          {value.nodeId === null && (
            <span className="text-muted-foreground"> (aqui)</span>
          )}
        </span>
        <ChevronDown
          className={cn(
            'size-5 shrink-0 text-muted-foreground transition-transform',
            open && 'rotate-180',
          )}
          aria-hidden
        />
      </button>

      {open && (
        <ul
          role="tree"
          aria-label="Onde guardar"
          className="max-h-72 overflow-y-auto rounded-xl border bg-card p-1"
        >
          <BatchTreeNode
            node={root}
            depth={0}
            currentId={place.id}
            openIds={place.path.map((node) => node.id)}
            created={created}
            selectedId={selectedId}
            onSelect={(node) =>
              onChange(
                node.id === place.id
                  ? { nodeId: null, name: null }
                  : { nodeId: node.id, name: node.name },
              )
            }
          />
        </ul>
      )}
    </div>
  )
}
