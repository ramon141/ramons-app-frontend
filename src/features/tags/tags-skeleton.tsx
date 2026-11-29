import { Pencil, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

import { TAG_ROW_CLASS } from './tag-row'

/** Linhas com a caixa e os botões reais; só etiqueta e contagem são skeleton. */
export function TagsSkeleton() {
  return (
    <ul
      role="status"
      aria-busy="true"
      aria-label="Carregando etiquetas"
      className="px-page pb-section md:grid md:grid-cols-2 md:items-start md:gap-x-3"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <li key={index} className="pb-2">
          <div className={TAG_ROW_CLASS}>
            <div className="flex min-h-14 min-w-0 flex-1 items-center gap-3">
              <Skeleton className="h-7 w-24 rounded-full" />
              <Skeleton className="h-4 w-12" />
            </div>
            <Button variant="ghost" size="icon" aria-label="Editar" disabled>
              <Pencil />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Excluir"
              disabled
              className="text-destructive"
            >
              <Trash2 />
            </Button>
          </div>
        </li>
      ))}
    </ul>
  )
}
