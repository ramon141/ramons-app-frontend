import type { LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'
import type { ReactNode } from 'react'

import { fade, slideUp, stagger, useMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

type EmptyStateProps = {
  icon: LucideIcon
  title: string
  description?: string
  /** Botão/link de ação (ex.: "Novo lugar"). */
  action?: ReactNode
  className?: string
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const { variants } = useMotion()

  return (
    <motion.div
      variants={variants(stagger)}
      initial="hidden"
      animate="visible"
      className={cn(
        'flex flex-col items-center gap-3 px-page py-section text-center',
        className,
      )}
    >
      <motion.div
        variants={variants(fade)}
        className="flex size-16 items-center justify-center rounded-2xl bg-gradient-soft text-primary"
      >
        <Icon className="size-8" aria-hidden />
      </motion.div>
      <motion.h2 variants={variants(slideUp)} className="text-lg font-semibold">
        {title}
      </motion.h2>
      {description && (
        <motion.p
          variants={variants(slideUp)}
          className="max-w-xs text-sm text-muted-foreground"
        >
          {description}
        </motion.p>
      )}
      {action && <motion.div variants={variants(slideUp)}>{action}</motion.div>}
    </motion.div>
  )
}
