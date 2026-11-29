import { useRootPlace } from '@/features/place/use-place-data'
import { PlaceError } from '@/features/place/place-error'
import { PlaceSkeleton } from '@/features/place/place-skeleton'
import { PlaceView } from '@/features/place/place-view'

/** Início: a raiz "Casa" como um lugar. */
export default function HomePage() {
  const root = useRootPlace()

  if (root.isPending) return <PlaceSkeleton />
  if (root.isError || !root.data) {
    return <PlaceError error={root.error} onRetry={() => void root.refetch()} />
  }
  return <PlaceView id={root.data.id} />
}
