import { Skeleton } from '@/components/ui/skeleton'

/** Esqueleto da tela de item: cabeçalho, trilha, foto, botão e textos. */
export function ItemSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando item" role="status">
      <div className="space-y-2 px-page py-3">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
      </div>
      <Skeleton className="mx-page mb-section h-5 w-1/2" />
      <div className="space-y-4 px-page">
        <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
        <Skeleton className="h-14 w-full rounded-lg" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  )
}
