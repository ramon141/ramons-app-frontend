import { Skeleton } from '@/components/ui/skeleton'

export function TagsSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Carregando etiquetas"
      className="space-y-2 px-page py-3"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-14 w-full rounded-xl" />
      ))}
    </div>
  )
}
