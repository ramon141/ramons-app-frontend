import { CloudOff, History } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'

import { useGetNodeHistory } from '@/api/generated/history/history'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { useNodeDetail } from '@/features/place/use-place-data'
import { stagger, useMotion } from '@/lib/motion'

import { HistoryEntry } from './history-entry'
import { findPreviousPlace } from './find-previous-place'
import { HistoryPreviousPlace } from './history-previous-place'
import { HistorySkeleton } from './history-skeleton'

const PAGE_SIZE = 50
const MAX_LIMIT = 200

/** Linha do tempo de um nó (lugar ou item). */
export function HistoryScreen({ id }: { id: number }) {
  const valid = Number.isInteger(id) && id > 0
  const { variants } = useMotion()
  const [limit, setLimit] = useState(PAGE_SIZE)
  const node = useNodeDetail(id)
  const query = useGetNodeHistory(
    id,
    { limit },
    {
      query: {
        enabled: valid,
        placeholderData: (previous) => previous,
        select: (response) => (response.status === 200 ? response.data : null),
      },
    },
  )
  const page = query.data
  const previous = page ? findPreviousPlace(page.items) : undefined
  const canLoadMore = !!page?.hasMore && limit < MAX_LIMIT

  return (
    <main>
      <PageHeader
        title="Histórico"
        subtitle={node.data?.name}
        back={
          node.data
            ? node.data.kind === 'lugar'
              ? node.data.isRoot
                ? '/'
                : `/lugar/${id}`
              : `/item/${id}`
            : true
        }
      />

      {query.isPending && valid ? (
        <HistorySkeleton />
      ) : query.isError || !page ? (
        <EmptyState
          icon={CloudOff}
          title="Não foi possível carregar"
          description={query.error?.message ?? 'Esse histórico não existe.'}
          action={
            <Button onClick={() => void query.refetch()}>Tentar de novo</Button>
          }
          className="pt-16"
        />
      ) : page.items.length === 0 ? (
        <EmptyState
          icon={History}
          title="Sem histórico ainda"
          description="Quando algo mudar aqui, cada passo aparece nesta linha do tempo."
          className="pt-16"
        />
      ) : (
        <div className="space-y-section px-page pb-section">
          {previous && <HistoryPreviousPlace entry={previous} />}
          <motion.ol
            variants={variants(stagger)}
            initial="hidden"
            animate="visible"
          >
            {page.items.map((entry, index) => (
              <HistoryEntry
                key={entry.id}
                entry={entry}
                last={index === page.items.length - 1}
              />
            ))}
          </motion.ol>
          {canLoadMore && (
            <Button
              variant="outline"
              className="w-full"
              disabled={query.isFetching}
              onClick={() => setLimit((value) => value + PAGE_SIZE)}
            >
              Mostrar mais antigos
            </Button>
          )}
        </div>
      )}
    </main>
  )
}
