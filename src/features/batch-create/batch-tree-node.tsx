import { Check, ChevronRight } from 'lucide-react'
import { useState } from 'react'

import { useGetNodeChildren } from '@/api/generated/nodes/nodes'
import { cn } from '@/lib/utils'

import type { CreatedContainer } from './batch-entry'

type TreeItem = { id: number; name: string }

type BatchTreeNodeProps = {
  node: TreeItem
  depth: number
  /** O lugar onde o cadastro foi aberto (recebe o selo "aqui"). */
  currentId: number
  /** Nós que já começam abertos: o caminho até `currentId`. */
  openIds: number[]
  created: CreatedContainer[]
  selectedId: number
  onSelect: (node: TreeItem) => void
}

const INDENT_PX = 16

/**
 * Uma linha da árvore. Os filhos (só lugares e itens que guardam coisas) são
 * buscados ao abrir; as caixas recém-cadastradas entram junto, sem esperar.
 */
export function BatchTreeNode({
  node,
  depth,
  currentId,
  openIds,
  created,
  selectedId,
  onSelect,
}: BatchTreeNodeProps) {
  const [expanded, setExpanded] = useState(openIds.includes(node.id))
  const children = useGetNodeChildren(
    node.id,
    { onlyContainers: true },
    {
      query: {
        enabled: expanded,
        select: (response) =>
          response.status === 200
            ? response.data.map((child) => ({ id: child.id, name: child.name }))
            : [],
      },
    },
  )

  const items: TreeItem[] = [
    ...(children.data ?? []),
    ...created
      .filter((box) => box.parentId === node.id)
      .map((box) => ({ id: box.nodeId, name: box.name })),
  ].filter(
    (item, index, all) =>
      all.findIndex((other) => other.id === item.id) === index,
  )
  const isEmpty = children.isSuccess && items.length === 0
  const selected = node.id === selectedId

  return (
    <li role="treeitem" aria-expanded={isEmpty ? undefined : expanded}>
      <div
        className="flex items-center"
        style={{ paddingLeft: depth * INDENT_PX }}
      >
        <button
          type="button"
          aria-label={`${expanded ? 'Fechar' : 'Abrir'} ${node.name}`}
          disabled={isEmpty}
          onClick={() => setExpanded((current) => !current)}
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-30"
        >
          <ChevronRight
            className={cn(
              'size-4 transition-transform',
              expanded && 'rotate-90',
            )}
            aria-hidden
          />
        </button>
        <button
          type="button"
          aria-pressed={selected}
          onClick={() => onSelect(node)}
          className={cn(
            'flex min-h-9 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
            selected ? 'bg-primary/10 font-medium' : 'hover:bg-muted',
          )}
        >
          <span className="truncate">{node.name}</span>
          {node.id === currentId && (
            <span className="shrink-0 text-xs text-muted-foreground">aqui</span>
          )}
          {selected && (
            <Check
              className="ml-auto size-4 shrink-0 text-primary"
              aria-hidden
            />
          )}
        </button>
      </div>

      {expanded && (
        <ul role="group">
          {children.isPending && (
            <li
              className="py-1 text-xs text-muted-foreground"
              style={{ paddingLeft: (depth + 1) * INDENT_PX + 36 }}
            >
              Carregando…
            </li>
          )}
          {items.map((item) => (
            <BatchTreeNode
              key={item.id}
              node={item}
              depth={depth + 1}
              currentId={currentId}
              openIds={openIds}
              created={created}
              selectedId={selectedId}
              onSelect={onSelect}
            />
          ))}
        </ul>
      )}
    </li>
  )
}
