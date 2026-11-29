import { ChevronRight } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router'

import { slideUp, useMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

type MoreRowProps = {
  icon: LucideIcon
  title: string
  description?: string
  /** Número em destaque à direita (some se `undefined`). */
  count?: number
  to?: string
  onClick?: () => void
  /** Linha de ação sensível (sair): tom vermelho, sem seta. */
  destructive?: boolean
}

const ROW =
  'flex min-h-14 w-full items-center gap-3 rounded-xl border bg-card p-3 text-left shadow-sm transition-colors outline-none active:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50'

/** Linha da aba Mais: ícone, título, descrição e contagem; link ou botão. */
export function MoreRow({
  icon: Icon,
  title,
  description,
  count,
  to,
  onClick,
  destructive,
}: MoreRowProps) {
  const { variants } = useMotion()
  const body = (
    <>
      <span
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-lg',
          destructive
            ? 'bg-destructive/10 text-destructive'
            : 'bg-gradient-soft text-primary',
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={cn('font-medium', destructive && 'text-destructive')}>
          {title}
        </span>
        {description && (
          <span className="truncate text-xs text-muted-foreground">
            {description}
          </span>
        )}
      </span>
      {count !== undefined && count > 0 && (
        <span className="min-w-6 rounded-full bg-primary px-2 py-0.5 text-center text-xs font-semibold text-primary-foreground">
          {count}
        </span>
      )}
      {!destructive && (
        <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
      )}
    </>
  )

  return (
    <motion.li variants={variants(slideUp)}>
      {to ? (
        <Link to={to} draggable={false} className={ROW}>
          {body}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={ROW}>
          {body}
        </button>
      )}
    </motion.li>
  )
}
