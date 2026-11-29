import { Skeleton } from '@/components/ui/skeleton'

import { SEARCH_ROW_CLASS } from './search-result-row'

/** Resultados com a caixa real; foto, nome, selo e caminho são skeleton. */
export function SearchSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Buscando">
      <Skeleton className="mb-2 h-5 w-24" />
      <ul className="space-y-2 md:grid md:grid-cols-2 md:gap-2 md:space-y-0">
        {Array.from({ length: 5 }, (_, index) => (
          <li key={index} className={SEARCH_ROW_CLASS}>
            <div className="flex min-h-tap items-center gap-3">
              <Skeleton className="aspect-square w-16 shrink-0 rounded-lg" />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-5 w-1/3 rounded-full" />
              </div>
            </div>
            <div className="mt-1 flex min-h-tap items-center border-t border-border/60 pt-1">
              <Skeleton className="h-4 w-40" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
