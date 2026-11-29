import { Skeleton } from '@/components/ui/skeleton'

export function HistorySkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Carregando histórico"
      className="space-y-5 px-page py-3"
    >
      <Skeleton className="h-20 w-full rounded-xl" />
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="flex gap-3">
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  )
}
