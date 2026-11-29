import { Skeleton } from '@/components/ui/skeleton'

export function RecentSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Carregando recentes"
      className="space-y-2 px-page py-3"
    >
      <Skeleton className="h-4 w-16" />
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 rounded-xl border p-2"
        >
          <Skeleton className="size-14 shrink-0 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  )
}
