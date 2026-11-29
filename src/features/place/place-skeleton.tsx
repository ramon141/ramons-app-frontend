import { Skeleton } from '@/components/ui/skeleton'

/** Esqueleto da tela de lugar: cabeçalho, trilha, capa e grade. */
export function PlaceSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando lugar" role="status">
      <div className="space-y-2 px-page py-3">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
      </div>
      <Skeleton className="mx-page mb-section h-5 w-1/2" />
      <div className="mx-auto mb-section max-w-sm px-page">
        <Skeleton className="aspect-square w-full rounded-2xl" />
      </div>
      <div className="grid grid-cols-2 gap-3 px-page">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="aspect-square rounded-xl" />
        ))}
      </div>
    </div>
  )
}
