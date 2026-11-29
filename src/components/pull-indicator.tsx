import { RefreshCw } from 'lucide-react'

import { cn } from '@/lib/utils'

import { PULL_THRESHOLD_PX } from '@/hooks/use-pull-to-refresh'

type PullIndicatorProps = { distance: number; refreshing: boolean }

/** Ícone que desce com o dedo; gira ao atualizar. */
export function PullIndicator({ distance, refreshing }: PullIndicatorProps) {
  const visible = refreshing || distance > 0
  const progress = Math.min(distance / PULL_THRESHOLD_PX, 1)
  const offset = refreshing ? PULL_THRESHOLD_PX / 2 : distance

  return (
    <div
      aria-hidden={!visible}
      className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center pt-safe"
      style={{
        transform: `translateY(${offset - 40}px)`,
        opacity: refreshing ? 1 : progress,
        transition:
          distance === 0
            ? 'transform var(--duration-base), opacity var(--duration-base)'
            : 'none',
      }}
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-card shadow-md ring-1 ring-border">
        <RefreshCw
          className={cn('size-5 text-primary', refreshing && 'animate-spin')}
          style={
            refreshing
              ? undefined
              : { transform: `rotate(${progress * 270}deg)` }
          }
          aria-hidden
        />
      </span>
    </div>
  )
}
