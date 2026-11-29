import { motion } from 'motion/react'
import { useId } from 'react'

import { transition, useMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

type Option<T extends string> = { value: T; label: string }

type SegmentedFilterProps<T extends string> = {
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
  label: string
  className?: string
}

/**
 * Filtro simples em segmentos (um valor ativo); alvos de 44px. O fundo do
 * segmento ativo desliza até o novo valor com mola (`layoutId`).
 */
export function SegmentedFilter<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: SegmentedFilterProps<T>) {
  const { transition: resolve } = useMotion()
  const indicatorId = useId() // um por instância: filtros na mesma tela não se misturam

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('flex gap-1 rounded-xl bg-muted p-1', className)}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'relative min-h-tap flex-1 rounded-lg px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
              active ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            {active && (
              <motion.span
                layoutId={indicatorId}
                transition={resolve(transition.snappy)}
                className="absolute inset-0 rounded-lg bg-card shadow-sm"
                aria-hidden
              />
            )}
            <span className="relative">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
