import { AnimatePresence, motion } from 'motion/react'
import type { Variants } from 'motion/react'
import type { ReactNode } from 'react'

import type { NodeSelection } from '@/components/node-selection'
import type { SwipeAction } from '@/components/swipe-card'
import { ItemCard } from '@/components/item-card'
import type { NodeCardData } from '@/components/node-card'
import { PlaceCard } from '@/components/place-card'
import { transition, useMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** Só os primeiros itens esperam; listas longas não ficam lentas. */
const MAX_CASCADE_STEPS = 12
const CASCADE_STEP_S = 0.04

const cell: Variants = {
  hidden: { opacity: 0, y: 12 },
  /** Excluído: encolhe e some (os vizinhos se reorganizam por `layout`). */
  exit: { opacity: 0, scale: 0.6, transition: transition.base },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      ...transition.base,
      delay: Math.min(index, MAX_CASCADE_STEPS) * CASCADE_STEP_S,
    },
  }),
}

type NodeGridProps = {
  nodes: NodeCardData[]
  /** Menu "⋮" de cada card (ex.: ações de status). */
  renderMenu?: (node: NodeCardData) => ReactNode
  /** Ação do arrasto de cada card (ex.: tirei do lugar / guardei). */
  swipeAction?: (node: NodeCardData) => SwipeAction | undefined
  selection?: NodeSelection
  className?: string
}

/** Grade de cards quadrados: 2 colunas no celular, até 5 no computador. */
export function NodeGrid({
  nodes,
  renderMenu,
  selection,
  swipeAction,
  className,
}: NodeGridProps) {
  const { variants } = useMotion()

  return (
    <motion.ul
      initial="hidden"
      animate="visible"
      className={cn(
        'grid grid-cols-2 gap-3 px-page sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5',
        className,
      )}
    >
      <AnimatePresence mode="popLayout">
        {nodes.map((node, index) => {
          const cardProps = {
            node,
            menu: selection?.active ? undefined : renderMenu?.(node),
            selection: selection && {
              active: selection.active,
              selected: selection.isSelected(node.id),
              onToggle: () => selection.toggle(node.id),
              onLongPress: () => selection.start(node.id),
            },
            swipe: swipeAction?.(node),
            className: 'h-full',
          }
          return (
            <motion.li
              key={node.id}
              layout
              custom={index}
              variants={variants(cell)}
              exit="exit"
              transition={{ layout: transition.soft }}
              className="min-w-0"
            >
              {node.kind === 'lugar' ? (
                <PlaceCard {...cardProps} />
              ) : (
                <ItemCard {...cardProps} />
              )}
            </motion.li>
          )
        })}
      </AnimatePresence>
    </motion.ul>
  )
}
