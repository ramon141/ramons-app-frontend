import type { ReactNode } from 'react'

import { labelColorClasses } from '@/lib/label-colors'
import { cn } from '@/lib/utils'

type TagChipProps = {
  name: string
  /** Nome da cor da paleta (verde, azul, ...). */
  color: string
  className?: string
  /** Conteúdo extra à direita (ex.: botão de remover). */
  children?: ReactNode
}

export function TagChip({ name, color, className, children }: TagChipProps) {
  const colors = labelColorClasses(color)
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
        colors.soft,
        className,
      )}
    >
      <span
        className={cn('size-1.5 shrink-0 rounded-full', colors.dot)}
        aria-hidden
      />
      <span className="truncate">{name}</span>
      {children}
    </span>
  )
}
