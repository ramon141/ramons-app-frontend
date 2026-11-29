import { motion } from 'motion/react'

import { transition, useMotion } from '@/lib/motion'

import { useOutOfPlaceBadge } from './out-of-place-badge-context'

const MAX_DISPLAY = 99
const POP_SCALE = 1.5

/** Badge âmbar com o total fora do lugar; "pula" com mola quando sobe. */
export function OutOfPlaceBadge() {
  const { count, pulse } = useOutOfPlaceBadge()
  const motionConfig = useMotion()

  if (count <= 0) return null

  return (
    <motion.span
      // nova key a cada pulo: remonta e reexecuta a mola
      key={pulse}
      initial={
        pulse > 0 && !motionConfig.reduced ? { scale: POP_SCALE } : false
      }
      animate={{ scale: 1 }}
      transition={motionConfig.transition(transition.snappy)}
      className="absolute -top-1 left-1/2 flex h-4 min-w-4 items-center justify-center rounded-full bg-warning px-1 text-[0.625rem] leading-none font-semibold text-warning-foreground"
      aria-label={`${count} fora do lugar`}
    >
      {count > MAX_DISPLAY ? `${MAX_DISPLAY}+` : count}
    </motion.span>
  )
}
