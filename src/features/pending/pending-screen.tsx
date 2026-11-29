import {
  CloudOff,
  ImageOff,
  PartyPopper,
  RefreshCw,
  SquareDashed,
} from 'lucide-react'
import { AnimatePresence } from 'motion/react'

import { useGetPending } from '@/api/generated/history/history'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

import { PendingSection } from './pending-section'
import { PendingSkeleton } from './pending-skeleton'
import { usePendingPhoto } from './use-pending-photo'

/** Pendências: lugares sem foto (com "Adicionar foto") e lugares vazios. */
export function PendingScreen() {
  const query = useGetPending({
    query: {
      select: (response) =>
        response.status === 200
          ? response.data
          : { placesWithoutPhoto: [], emptyPlaces: [] },
    },
  })
  const photo = usePendingPhoto()
  const { refetch, isFetching } = query
  const withoutPhoto = query.data?.placesWithoutPhoto ?? []
  const empty = query.data?.emptyPlaces ?? []
  const total = withoutPhoto.length + empty.length

  return (
    <main>
      {photo.portal}
      <PageHeader
        title="Pendências"
        subtitle={
          query.data ? (
            total === 0 ? (
              'Nada pendente'
            ) : total === 1 ? (
              '1 lugar para resolver'
            ) : (
              `${total} lugares para resolver`
            )
          ) : query.isPending ? (
            <Skeleton className="mt-0.5 h-4 w-28" />
          ) : undefined
        }
        back="/mais"
        actions={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Atualizar"
            disabled={isFetching}
            onClick={() => void refetch()}
          >
            <RefreshCw className={cn(isFetching && 'animate-spin')} />
          </Button>
        }
      />

      {query.isPending ? (
        <PendingSkeleton />
      ) : query.isError ? (
        <EmptyState
          icon={CloudOff}
          title="Não foi possível carregar"
          description={query.error.message}
          action={
            <Button onClick={() => void refetch()}>Tentar de novo</Button>
          }
          className="pt-16"
        />
      ) : total === 0 ? (
        <EmptyState
          icon={PartyPopper}
          title="Sem pendências!"
          description="Todos os lugares têm foto e algo dentro."
          className="pt-16"
        />
      ) : (
        <div className="space-y-section px-page pb-section">
          <AnimatePresence initial={false}>
            {withoutPhoto.length > 0 && (
              <PendingSection
                key="photo"
                title="Lugares sem foto"
                icon={ImageOff}
                places={withoutPhoto}
                onAddPhoto={photo.start}
                busyId={photo.busyId}
              />
            )}
            {empty.length > 0 && (
              <PendingSection
                key="empty"
                title="Lugares vazios"
                icon={SquareDashed}
                places={empty}
                busyId={photo.busyId}
              />
            )}
          </AnimatePresence>
        </div>
      )}
    </main>
  )
}
