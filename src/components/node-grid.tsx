import { AnimatePresence, motion } from 'motion/react'
import type { Variants } from 'motion/react'
import { memo, useCallback, useEffect, useRef } from 'react'
import type { ReactNode, Ref } from 'react'

import type { NodeSelection } from '@/components/node-selection'
import type { SwipeAction } from '@/components/swipe-card'
import { ItemCard } from '@/components/item-card'
import type { NodeCardData } from '@/components/node-card'
import { PlaceCard } from '@/components/place-card'
import { CASCADE_STEP_S, transition, useMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** Só os primeiros itens esperam; listas longas não ficam lentas. */
const MAX_CASCADE_STEPS = 12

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

/** Colunas da grade; o skeleton usa as mesmas. */
export const NODE_GRID_CLASS =
  'grid grid-cols-2 gap-3 px-page sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'

type NodeGridProps = {
  nodes: NodeCardData[]
  /**
   * Menu "⋮" de cada card (ex.: ações de status). Deve ser estável (função
   * de módulo): senão a memoização das células não vale.
   */
  renderMenu?: (node: NodeCardData) => ReactNode
  /** Ação do arrasto de cada card (também estável). */
  swipeAction?: (node: NodeCardData) => SwipeAction | undefined
  selection?: NodeSelection
  className?: string
}

type GridCellProps = {
  /** Repassada ao `li`: o `popLayout` do AnimatePresence mede a célula. */
  ref?: Ref<HTMLLIElement>
  node: NodeCardData
  index: number
  variants: Variants
  renderMenu?: (node: NodeCardData) => ReactNode
  swipeAction?: (node: NodeCardData) => SwipeAction | undefined
  /** Só os primitivos do estado de seleção: o resto muda sem re-render. */
  selecting: boolean
  selected: boolean
  hasSelection: boolean
  onToggle: (id: number) => void
  onStart: (id: number) => void
}

/** Uma célula da grade: só renderiza de novo se o próprio nó/seleção mudar. */
const GridCell = memo(function GridCell({
  ref,
  node,
  index,
  variants,
  renderMenu,
  swipeAction,
  selecting,
  selected,
  hasSelection,
  onToggle,
  onStart,
}: GridCellProps) {
  const cardProps = {
    node,
    menu: selecting ? undefined : renderMenu?.(node),
    selection: hasSelection
      ? {
          active: selecting,
          selected,
          onToggle: () => onToggle(node.id),
          onLongPress: () => onStart(node.id),
        }
      : undefined,
    swipe: swipeAction?.(node),
    className: 'h-full',
  }

  return (
    <motion.li
      ref={ref}
      layout
      custom={index}
      variants={variants}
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
})

/** Grade de cards quadrados: 2 colunas no celular, até 5 no computador. */
export function NodeGrid({
  nodes,
  renderMenu,
  selection,
  swipeAction,
  className,
}: NodeGridProps) {
  const { variants } = useMotion()
  const cellVariants = variants(cell)

  // Os handlers de `selection` mudam a cada render; os da célula não.
  const latest = useRef(selection)
  useEffect(() => {
    latest.current = selection
  })
  const onToggle = useCallback((id: number) => latest.current?.toggle(id), [])
  const onStart = useCallback((id: number) => latest.current?.start(id), [])

  return (
    <motion.ul
      initial="hidden"
      animate="visible"
      className={cn(NODE_GRID_CLASS, className)}
    >
      <AnimatePresence mode="popLayout">
        {nodes.map((node, index) => (
          <GridCell
            key={node.id}
            node={node}
            index={index}
            variants={cellVariants}
            renderMenu={renderMenu}
            swipeAction={swipeAction}
            selecting={!!selection?.active}
            selected={!!selection?.isSelected(node.id)}
            hasSelection={!!selection}
            onToggle={onToggle}
            onStart={onStart}
          />
        ))}
      </AnimatePresence>
    </motion.ul>
  )
}
