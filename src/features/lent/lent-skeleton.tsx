import type { ReactNode } from 'react'

import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { PackageCheck } from 'lucide-react'

import { LENT_CARD_CLASS } from './lent-card'

/** Cards com a caixa real; só foto, nome, selo, datas e caminho são skeleton. */
export function LentSkeleton({ filter }: { filter: ReactNode }) {
  return (
    <div className="space-y-3 px-page pb-section">
      {filter}
      <ul
        role="status"
        aria-busy="true"
        aria-label="Carregando emprestados"
        className="md:grid md:grid-cols-2 md:items-start md:gap-x-3"
      >
        {Array.from({ length: 3 }, (_, index) => (
          <li key={index} className="pb-3">
            <article className={LENT_CARD_CLASS}>
              <div className="flex gap-3">
                <Skeleton className="aspect-square w-20 shrink-0 rounded-lg" />
                <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-5 w-24 rounded-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
              <Skeleton className="h-4 w-2/3" />
              <div className="flex min-h-tap items-center gap-1 text-xs text-muted-foreground">
                <span className="shrink-0">Origem</span>
                <Skeleton className="h-4 w-40" />
              </div>
              <Button size="lg" className="min-h-tap w-full" disabled>
                <PackageCheck aria-hidden />
                Voltou
              </Button>
            </article>
          </li>
        ))}
      </ul>
    </div>
  )
}
