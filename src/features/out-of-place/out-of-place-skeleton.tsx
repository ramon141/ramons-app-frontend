import { PackageCheck } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

import { OUT_OF_PLACE_CARD_CLASS } from './out-of-place-card'

/** Cards com a caixa real; só foto, nome, tempo e caminho são skeleton. */
export function OutOfPlaceSkeleton() {
  return (
    <div className="space-y-section px-page pb-section">
      <section aria-label="Carregando itens fora do lugar">
        <Skeleton className="mb-2 h-5 w-32" />
        <ul role="status" aria-busy="true">
          {Array.from({ length: 3 }, (_, index) => (
            <li key={index} className="pb-3">
              <article className={OUT_OF_PLACE_CARD_CLASS}>
                <div className="flex gap-3">
                  <Skeleton className="aspect-square w-20 shrink-0 rounded-lg" />
                  <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-6 w-32 rounded-full" />
                  </div>
                </div>
                <div className="flex min-h-tap items-center gap-1 text-xs text-muted-foreground">
                  <span className="shrink-0">Volta para</span>
                  <Skeleton className="h-4 w-40" />
                </div>
                <Button size="lg" className="min-h-tap w-full" disabled>
                  <PackageCheck aria-hidden />
                  Guardei
                </Button>
              </article>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
