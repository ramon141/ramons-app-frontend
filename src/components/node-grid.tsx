import { motion } from 'motion/react'
import type { Variants } from 'motion/react'
import type { ReactNode } from 'react'

import type { NodeSelection } from '@/components/node-selection'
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
  selection?: NodeSelection
  className?: string
}

/** Grade de cards quadrados: 2 colunas no celular, até 5 no computador. */
export function NodeGrid({
  nodes,
  renderMenu,
  selection,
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
      {nodes.map((node, index) => (
        <motion.li
          key={node.id}
          custom={index}
          variants={variants(cell)}
          className="min-w-0"
        >
          {node.kind === 'lugar' ? (
            <PlaceCard
              node={node}
              menu={selection?.active ? undefined : renderMenu?.(node)}
              selection={
                selection && {
                  active: selection.active,
                  selected: selection.isSelected(node.id),
                  onToggle: () => selection.toggle(node.id),
                  onLongPress: () => selection.start(node.id),
                }
              }
              className="h-full"
            />
          ) : (
            <ItemCard
              node={node}
              menu={selection?.active ? undefined : renderMenu?.(node)}
              selection={
                selection && {
                  active: selection.active,
                  selected: selection.isSelected(node.id),
                  onToggle: () => selection.toggle(node.id),
                  onLongPress: () => selection.start(node.id),
                }
              }
              className="h-full"
            />
          )}
        </motion.li>
      ))}
    </motion.ul>
  )
}
