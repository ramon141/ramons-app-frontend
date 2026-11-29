import { Archive, Layers } from 'lucide-react'
import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import type { NodeDto } from '@/api/generated/model'
import { Photo } from '@/components/photo'
import { StatusBadge } from '@/components/status-badge'
import { TagChip } from '@/components/tag-chip'
import { useMotion } from '@/lib/motion'
import { prefetchNode } from '@/lib/prefetch-node'
import { cn } from '@/lib/utils'

/** Só o que o card usa: aceita `NodeDto` e `NodeDetailDto`. */
export type NodeCardData = Pick<
  NodeDto,
  | 'id'
  | 'kind'
  | 'name'
  | 'hasQuantity'
  | 'quantity'
  | 'isContainer'
  | 'status'
  | 'statusSince'
  | 'thumbUrl'
  | 'tags'
  | 'childrenCount'
  | 'effectiveStatus'
>

export type NodeCardProps = {
  node: NodeCardData
  /** Destino do toque; por padrão a página do nó. */
  to?: string
  className?: string
  /** Menu "⋮" no canto da foto (fora do link, para não aninhar botões). */
  menu?: ReactNode
}

const MAX_TAGS = 2

function Indicator({
  icon: Icon,
  children,
}: {
  icon: typeof Layers
  children: string
}) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <Icon className="size-3.5" aria-hidden />
      {children}
    </span>
  )
}

function childrenLabel(count: number) {
  return count === 1 ? '1 item' : `${count} itens`
}

/** Base visual de PlaceCard e ItemCard. */
export function NodeCard({ node, to, className, menu }: NodeCardProps) {
  const { tap } = useMotion()
  const href =
    to ?? (node.kind === 'lugar' ? `/lugar/${node.id}` : `/item/${node.id}`)
  const extraTags = node.tags.length - MAX_TAGS
  const warm = () =>
    prefetchNode({
      id: node.id,
      kind: node.kind,
      isContainer: node.isContainer,
    })

  return (
    <motion.div whileTap={tap} className={cn('relative', className)}>
      <Link
        to={href}
        onPointerEnter={warm}
        onPointerDown={warm}
        onFocus={warm}
        className={cn(
          'flex h-full flex-col gap-2 rounded-xl border bg-card p-2 shadow-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
        )}
      >
        <Photo
          src={node.thumbUrl}
          alt=""
          kind={node.kind}
          nodeId={node.id}
          loading="lazy"
        />

        <div className="flex flex-1 flex-col gap-1.5 px-1 pb-1">
          <h3 className="line-clamp-2 text-sm leading-snug font-medium">
            {node.name}
          </h3>

          <StatusBadge
            status={node.status}
            statusSince={node.statusSince}
            effectiveStatus={node.effectiveStatus}
            className="self-start"
          />

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {node.hasQuantity && node.quantity !== null && (
              <span className="text-xs font-medium text-foreground">
                ×{node.quantity}
              </span>
            )}
            {node.kind === 'item' && node.isContainer && (
              <Indicator icon={Archive}>Guarda coisas</Indicator>
            )}
            {(node.kind === 'lugar' || node.isContainer) && (
              <Indicator icon={Layers}>
                {childrenLabel(node.childrenCount)}
              </Indicator>
            )}
          </div>

          {node.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {node.tags.slice(0, MAX_TAGS).map((tag) => (
                <TagChip key={tag.id} name={tag.name} color={tag.color} />
              ))}
              {extraTags > 0 && (
                <span className="self-center text-xs text-muted-foreground">
                  +{extraTags}
                </span>
              )}
            </div>
          )}
        </div>
      </Link>
      {menu && <div className="absolute top-3 right-3">{menu}</div>}
    </motion.div>
  )
}
