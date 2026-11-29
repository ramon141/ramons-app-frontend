import { motion } from 'motion/react'
import { Link } from 'react-router'

import type { NodeDetailDto } from '@/api/generated/model'
import { Breadcrumb } from '@/components/breadcrumb'
import { Highlight } from '@/components/highlight'
import { Photo } from '@/components/photo'
import { StatusBadge } from '@/components/status-badge'
import { TagChip } from '@/components/tag-chip'
import { slideUp, useMotion } from '@/lib/motion'
import { nodeHref } from '@/lib/node-href'
import { prefetchNode } from '@/lib/prefetch-node'

const MAX_TAGS = 3

/** Caixa do resultado; o skeleton usa a mesma. */
export const SEARCH_ROW_CLASS = 'rounded-xl border bg-card p-2 shadow-sm'

type SearchResultRowProps = {
  node: NodeDetailDto
  query: string
  /** Chamado ao abrir o resultado (guarda a busca nas recentes). */
  onOpen: () => void
}

/** Resultado: miniatura, nome com o termo destacado, selos e caminho clicável. */
export function SearchResultRow({ node, query, onOpen }: SearchResultRowProps) {
  const { variants } = useMotion()
  const warm = () =>
    prefetchNode({
      id: node.id,
      kind: node.kind,
      isContainer: node.isContainer,
    })

  return (
    <motion.li variants={variants(slideUp)} className={SEARCH_ROW_CLASS}>
      <Link
        to={nodeHref(node)}
        draggable={false}
        onClick={onOpen}
        onPointerEnter={warm}
        onPointerDown={warm}
        className="flex min-h-tap items-center gap-3 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <div className="w-16 shrink-0">
          <Photo
            src={node.thumbUrl}
            alt=""
            kind={node.kind}
            nodeId={node.id}
            loading="lazy"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <h3 className="line-clamp-2 text-sm leading-snug font-semibold">
            <Highlight text={node.name} query={query} />
            {node.hasQuantity && node.quantity !== null && (
              <span className="ml-1 font-medium text-muted-foreground">
                ×{node.quantity}
              </span>
            )}
          </h3>
          <StatusBadge
            status={node.status}
            statusSince={node.statusSince}
            effectiveStatus={node.effectiveStatus}
            className="self-start"
          />
          {node.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {node.tags.slice(0, MAX_TAGS).map((tag) => (
                <TagChip key={tag.id} name={tag.name} color={tag.color} />
              ))}
            </div>
          )}
        </div>
      </Link>
      {node.path.length > 0 && (
        <Breadcrumb
          items={node.path}
          linkLast
          className="mt-1 border-t border-border/60 pt-1"
        />
      )}
    </motion.li>
  )
}
