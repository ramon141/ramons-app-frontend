import { AlertTriangle, Clock, PackageCheck } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router'

import type { OutOfPlaceNodeDto } from '@/api/generated/model'
import { Breadcrumb } from '@/components/breadcrumb'
import { Thumb } from '@/components/photo'
import { SwipeCard } from '@/components/swipe-card'
import type { SwipeAction } from '@/components/swipe-card'
import { Button } from '@/components/ui/button'
import { exitCollapse, slideUp, useMotion } from '@/lib/motion'
import { nodeHref } from '@/lib/node-href'
import { cn } from '@/lib/utils'

import { OutOfPlaceContents } from './out-of-place-contents'
import { outSinceLabel } from './out-of-place-time'

/** Caixa do card; o skeleton usa a mesma. */
export const OUT_OF_PLACE_CARD_CLASS =
  'flex flex-col gap-2 rounded-xl border bg-card p-3 shadow-sm'

type OutOfPlaceCardProps = {
  node: OutOfPlaceNodeDto
  onStore: (node: OutOfPlaceNodeDto) => void
}

/** Card de algo fora do lugar: foto, nome, tempo, caminho de volta e "Guardei". */
export function OutOfPlaceCard({ node, onStore }: OutOfPlaceCardProps) {
  const { variants } = useMotion()
  const overdue = node.isOverdue
  const swipe: SwipeAction = {
    tone: 'success',
    icon: PackageCheck,
    label: 'Guardei',
    armedLabel: 'Solte para guardar',
    onTrigger: () => onStore(node),
  }
  const trail = node.returnPathNodes.map((step) => ({
    ...step,
    kind: 'lugar' as const,
  }))

  return (
    <motion.li
      variants={variants(slideUp)}
      exit={exitCollapse}
      className="pb-3"
    >
      <SwipeCard action={swipe}>
        <article
          className={cn(
            OUT_OF_PLACE_CARD_CLASS,
            'h-full', // lado a lado, o menor estica até a altura do maior
            overdue &&
              'border-2 border-warning bg-warning-soft shadow-md ring-2 ring-warning/30',
          )}
        >
          <div className="flex gap-3">
            <Link
              to={nodeHref(node)}
              draggable={false}
              aria-label={`Abrir ${node.name}`}
              className="block w-20 shrink-0 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Thumb
                src={node.thumbUrl}
                alt=""
                kind={node.kind}
                nodeId={node.id}
              />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
              <h3 className="line-clamp-2 text-base leading-snug font-semibold">
                <Link
                  to={nodeHref(node)}
                  draggable={false}
                  className="outline-none focus-visible:underline"
                >
                  {node.name}
                </Link>
              </h3>
              <p
                className={cn(
                  'inline-flex items-center gap-1 self-start rounded-full px-2 py-0.5 text-xs font-medium',
                  overdue
                    ? 'bg-warning px-2.5 py-1 font-semibold text-warning-foreground'
                    : 'bg-warning-soft text-warning-soft-foreground',
                )}
              >
                {overdue ? (
                  <AlertTriangle className="size-4" aria-hidden />
                ) : (
                  <Clock className="size-3" aria-hidden />
                )}
                {outSinceLabel(node)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <span className="shrink-0">Volta para</span>
            <Breadcrumb items={trail} linkLast className="min-w-0 flex-1" />
          </div>

          <OutOfPlaceContents contents={node.contents} />

          <Button
            type="button"
            size="lg"
            className="mt-auto min-h-tap w-full"
            onClick={() => onStore(node)}
          >
            <PackageCheck aria-hidden />
            Guardei
          </Button>
        </article>
      </SwipeCard>
    </motion.li>
  )
}
