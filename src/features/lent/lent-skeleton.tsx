import { Skeleton } from '@/components/ui/skeleton'

export function LentSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Carregando emprestados"
      className="space-y-3 px-page py-3"
    >
      <Skeleton className="h-12 w-full rounded-xl" />
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="space-y-3 rounded-xl border p-3">
          <div className="flex gap-3">
            <Skeleton className="size-20 shrink-0 rounded-lg" />
            <div className="flex-1 space-y-2 pt-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-5 w-1/3 rounded-full" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>
      ))}
    </div>
  )
}
