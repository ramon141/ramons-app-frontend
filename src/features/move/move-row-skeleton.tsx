import { ChevronRight } from 'lucide-react'

import { Skeleton } from '@/components/ui/skeleton'

/** Linhas de destino com a caixa real; foto, nome e detalhe são skeleton. */
export function MoveRowsSkeleton() {
  return (
    <ul className="space-y-2" role="status" aria-busy="true">
      {[0, 1, 2].map((key) => (
        <li
          key={key}
          className="flex min-h-16 w-full items-center gap-3 rounded-xl border bg-card p-2"
        >
          <Skeleton className="size-12 shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
        </li>
      ))}
    </ul>
  )
}
