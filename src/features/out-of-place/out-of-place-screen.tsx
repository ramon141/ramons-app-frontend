import { CloudOff, RefreshCw } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import { useState } from 'react'

import { markBack, useListOutOfPlace } from '@/api/generated/status/status'
import type { OutOfPlaceNodeDto } from '@/api/generated/model'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useOutOfPlaceBadge } from '@/features/shell/out-of-place-badge-context'
import { runWithUndo } from '@/lib/run-with-undo'
import { cn } from '@/lib/utils'

import { AllInPlace } from './all-in-place'
import { OutOfPlaceSection } from './out-of-place-section'
import { OutOfPlaceSkeleton } from './out-of-place-skeleton'
import { PullIndicator } from '@/components/pull-indicator'
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh'

function subtitleOf(count: number) {
  if (count === 0) return 'Tudo no lugar'
  return count === 1 ? '1 item fora do lugar' : `${count} itens fora do lugar`
}

/** Tela "Fora do lugar": vencidos no topo, depois o resto; "Guardei" com Desfazer. */
export function OutOfPlaceScreen() {
  const query = useListOutOfPlace({
    query: {
      select: (response) => (response.status === 200 ? response.data : []),
    },
  })
  const { count } = useOutOfPlaceBadge()
  // cards já guardados: saem na hora, sem esperar a releitura da lista
  const [stored, setStored] = useState<number[]>([])
  const { refetch, isFetching } = query
  const pull = usePullToRefresh(async () => {
    await refetch()
  })

  const store = (node: OutOfPlaceNodeDto) => {
    setStored((ids) => [...ids, node.id])
    void runWithUndo(
      markBack({ nodeIds: [node.id] }),
      `“${node.name}” foi guardado.`,
    ).then(() => {
      // em sucesso a lista já foi relida; em erro o card volta
      setStored((ids) => ids.filter((id) => id !== node.id))
    })
  }

  const nodes = (query.data ?? []).filter((node) => !stored.includes(node.id))
  const overdue = nodes.filter((node) => node.isOverdue)
  const recent = nodes.filter((node) => !node.isOverdue)

  return (
    <main>
      <PageHeader
        title="Fora do lugar"
        subtitle={
          query.isPending ? (
            <Skeleton className="mt-0.5 h-4 w-32" />
          ) : (
            subtitleOf(count)
          )
        }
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
      <PullIndicator distance={pull.distance} refreshing={pull.refreshing} />

      {query.isPending ? (
        <OutOfPlaceSkeleton />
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
      ) : nodes.length === 0 ? (
        <AllInPlace />
      ) : (
        <div className="space-y-section px-page pb-section">
          <AnimatePresence initial={false}>
            {overdue.length > 0 && (
              <OutOfPlaceSection
                key="overdue"
                title="Há mais de 7 dias"
                nodes={overdue}
                alert
                onStore={store}
              />
            )}
            {recent.length > 0 && (
              <OutOfPlaceSection
                key="recent"
                title={overdue.length > 0 ? 'Mais recentes' : 'Fora do lugar'}
                nodes={recent}
                onStore={store}
              />
            )}
          </AnimatePresence>
        </div>
      )}
    </main>
  )
}
