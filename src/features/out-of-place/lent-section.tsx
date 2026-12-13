import { PackageOpen, Plane } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import type { LentNodeDto } from '@/api/generated/model'
import { LentCard } from '@/features/lent/lent-card'
import { fade, stagger, useMotion } from '@/lib/motion'

const SECTION = {
  emprestado: { title: 'Emprestados', icon: PackageOpen },
  fora_de_casa: { title: 'Fora de casa', icon: Plane },
} as const

type LentSectionProps = {
  type: LentNodeDto['type']
  nodes: LentNodeDto[]
  onReturn: (node: LentNodeDto) => void
}

/** Grupo de emprestados ou fora de casa na tela "Fora do lugar". */
export function LentSection({ type, nodes, onReturn }: LentSectionProps) {
  const { variants } = useMotion()
  const { title, icon: Icon } = SECTION[type]

  return (
    <motion.section
      variants={variants(fade)}
      initial="hidden"
      animate="visible"
      exit="exit"
      aria-label={title}
    >
      <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        <Icon className="size-4" aria-hidden />
        {title}
        <span className="rounded-full bg-muted px-2 text-xs">
          {nodes.length}
        </span>
      </h2>
      <motion.ul
        variants={variants(stagger)}
        initial="hidden"
        animate="visible"
        className="md:grid md:grid-cols-2 md:items-start md:gap-x-3"
      >
        <AnimatePresence initial={false}>
          {nodes.map((node) => (
            <LentCard key={node.id} node={node} onReturn={onReturn} />
          ))}
        </AnimatePresence>
      </motion.ul>
    </motion.section>
  )
}
