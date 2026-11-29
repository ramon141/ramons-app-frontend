import { NODE_CARD_SHELL } from '@/components/node-card'
import { NODE_GRID_CLASS } from '@/components/node-grid'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

/** Card de nó com a caixa real; só foto, nome e selo viram skeleton. */
export function NodeCardSkeleton() {
  return (
    <div className={NODE_CARD_SHELL}>
      <Skeleton className="aspect-square w-full rounded-lg" />
      <div className="flex flex-col gap-1.5 px-1 pb-1">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    </div>
  )
}

type NodeGridSkeletonProps = {
  count?: number
  className?: string
}

/** Grade de `NodeCardSkeleton` com as mesmas colunas da `NodeGrid`. */
export function NodeGridSkeleton({
  count = 6,
  className,
}: NodeGridSkeletonProps) {
  return (
    <ul
      role="status"
      aria-busy="true"
      aria-label="Carregando conteúdo"
      className={cn(NODE_GRID_CLASS, className)}
    >
      {Array.from({ length: count }, (_, index) => (
        <li key={index}>
          <NodeCardSkeleton />
        </li>
      ))}
    </ul>
  )
}
