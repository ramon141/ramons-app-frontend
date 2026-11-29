import type { LucideIcon } from 'lucide-react'
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from 'motion/react'
import { useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { useMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** Arrastar além disso (px) confirma a ação; antes disso o card volta. */
export const SWIPE_THRESHOLD_PX = 96
/** Quanto o card pode andar (resistência depois do limiar). */
const MAX_TRAVEL_PX = SWIPE_THRESHOLD_PX * 1.4
/** Menos que isso é toque, não arrasto: o clique para abrir é mantido. */
const TAP_SLOP_PX = 8
const SETTLE = { type: 'spring', stiffness: 520, damping: 34 } as const

export type SwipeAction = {
  /** Texto enquanto arrasta ("Tirei do lugar"). */
  label: string
  /** Texto depois de passar do limiar ("Solte para confirmar"). */
  armedLabel: string
  tone: 'warning' | 'success'
  icon: LucideIcon
  onTrigger: () => void
}

const TONE = {
  warning: 'bg-warning text-warning-foreground',
  success: 'bg-primary text-primary-foreground',
} as const

type SwipeCardProps = {
  action?: SwipeAction
  /** Falso no modo de seleção (o toque marca em vez de arrastar). */
  enabled?: boolean
  className?: string
  children: ReactNode
}

/**
 * Card que acompanha o dedo no eixo X e revela uma ação atrás. Passou do
 * limiar e soltou: dispara `onTrigger`; antes disso, volta com mola. O eixo
 * Y fica livre para a rolagem (o Motion usa `touch-action: pan-y`). Com
 * "reduzir movimento" o gesto fica desligado (o menu tem a mesma ação).
 */
export function SwipeCard({
  action,
  enabled = true,
  className,
  children,
}: SwipeCardProps) {
  const { reduced } = useMotion()
  const x = useMotionValue(0)
  const [armed, setArmed] = useState(false)
  const armedRef = useRef(false)
  const dragged = useRef(false)
  const active = !!action && enabled && !reduced

  const reveal = useTransform(
    x,
    [-SWIPE_THRESHOLD_PX, 0, SWIPE_THRESHOLD_PX],
    [1, 0, 1],
  )
  const showLeft = useTransform(x, [0, 24], [0, 1])
  const showRight = useTransform(x, [-24, 0], [1, 0])

  useMotionValueEvent(x, 'change', (value) => {
    const past = Math.abs(value) >= SWIPE_THRESHOLD_PX
    if (past === armedRef.current) return
    armedRef.current = past
    setArmed(past)
    if (past) navigator.vibrate?.(10)
  })

  const Icon = action?.icon
  const label = armed ? action?.armedLabel : action?.label
  const content = Icon && (
    <span className="flex flex-col items-center gap-1 px-3 text-xs font-semibold">
      <Icon
        className={cn('size-6 transition-transform', armed && 'scale-125')}
        aria-hidden
      />
      {label}
    </span>
  )

  return (
    <div
      className={cn(
        'relative h-full',
        active && 'overflow-hidden rounded-xl',
        className,
      )}
    >
      {active && action && (
        <motion.div
          aria-hidden
          style={{ opacity: reveal }}
          className={cn(
            'absolute inset-0 flex items-center justify-between',
            TONE[action.tone],
            armed && 'brightness-95',
          )}
        >
          <motion.div style={{ opacity: showLeft }}>{content}</motion.div>
          <motion.div style={{ opacity: showRight }}>{content}</motion.div>
        </motion.div>
      )}
      <motion.div
        drag={active ? 'x' : false}
        style={{ x }}
        dragConstraints={{ left: -MAX_TRAVEL_PX, right: MAX_TRAVEL_PX }}
        dragElastic={0.1}
        dragMomentum={false}
        onDragEnd={(_, info) => {
          dragged.current = Math.abs(info.offset.x) > TAP_SLOP_PX
          // o clique que vem logo após soltar é do arrasto, não um toque
          setTimeout(() => (dragged.current = false), 60)
          const passed = Math.abs(x.get()) >= SWIPE_THRESHOLD_PX
          void animate(x, 0, SETTLE)
          if (passed) action?.onTrigger()
        }}
        onClickCapture={(event) => {
          if (!dragged.current) return
          event.preventDefault()
          event.stopPropagation()
        }}
        className="relative h-full"
      >
        {children}
      </motion.div>
    </div>
  )
}
