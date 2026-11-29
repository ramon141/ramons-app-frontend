import { Camera, ExternalLink } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

import { PENDING_ROW_CLASS } from './pending-row'

/** Linhas com a caixa real e os botões; só foto, nome e caminho são skeleton. */
export function PendingSkeleton() {
  return (
    <div className="space-y-section px-page pb-section">
      <section aria-label="Carregando pendências">
        <Skeleton className="mb-2 h-5 w-40" />
        <ul
          role="status"
          aria-busy="true"
          className="md:grid md:grid-cols-2 md:items-start md:gap-x-3"
        >
          {Array.from({ length: 3 }, (_, index) => (
            <li key={index} className="pb-3">
              <div className={PENDING_ROW_CLASS}>
                <div className="flex items-center gap-3">
                  <Skeleton className="aspect-square w-16 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button className="flex-1" disabled>
                    <Camera aria-hidden />
                    Adicionar foto
                  </Button>
                  <Button variant="outline" disabled>
                    <ExternalLink aria-hidden />
                    Abrir
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
