import { Skeleton } from '@/components/ui/skeleton'

import { RECENT_ROW_CLASS } from './recent-row'

/** Linhas com a caixa real; foto, nome, ação, tempo e caminho são skeleton. */
export function RecentSkeleton() {
  return (
    <div className="space-y-section px-page pb-section">
      <section aria-label="Carregando recentes">
        <Skeleton className="mb-2 h-5 w-16" />
        <ul
          role="status"
          aria-busy="true"
          className="space-y-2 md:grid md:grid-cols-2 md:gap-2 md:space-y-0"
        >
          {Array.from({ length: 6 }, (_, index) => (
            <li key={index} className={RECENT_ROW_CLASS}>
              <Skeleton className="aspect-square w-14 shrink-0 rounded-lg" />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
