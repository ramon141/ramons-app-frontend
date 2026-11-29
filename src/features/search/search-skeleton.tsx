import { Skeleton } from '@/components/ui/skeleton'

export function SearchSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Buscando"
      className="space-y-2"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 rounded-xl border p-2"
        >
          <Skeleton className="size-16 shrink-0 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/3 rounded-full" />
            <Skeleton className="h-3 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  )
}
