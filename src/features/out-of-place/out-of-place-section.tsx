import { AlertTriangle, MapPinOff } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import type { OutOfPlaceNodeDto } from '@/api/generated/model'
import { fade, stagger, useMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

import { OutOfPlaceCard } from './out-of-place-card'

type OutOfPlaceSectionProps = {
  title: string
  nodes: OutOfPlaceNodeDto[]
  alert?: boolean
  onStore: (node: OutOfPlaceNodeDto) => void
}

/** Grupo de cards com título; some junto quando esvazia. */
export function OutOfPlaceSection({
  title,
  nodes,
  alert,
  onStore,
}: OutOfPlaceSectionProps) {
  const { variants } = useMotion()
  const Icon = alert ? AlertTriangle : MapPinOff

  return (
    <motion.section
      variants={variants(fade)}
      initial="hidden"
      animate="visible"
      exit="exit"
      aria-label={title}
    >
      <h2
        className={cn(
          'mb-2 flex items-center gap-2 text-sm font-semibold',
          alert ? 'text-warning-soft-foreground' : 'text-muted-foreground',
        )}
      >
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
            <OutOfPlaceCard key={node.id} node={node} onStore={onStore} />
          ))}
        </AnimatePresence>
      </motion.ul>
    </motion.section>
  )
}
