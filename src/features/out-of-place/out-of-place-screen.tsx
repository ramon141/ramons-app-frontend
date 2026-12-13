import { CloudOff, RefreshCw } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import { useState } from 'react'

import {
  markBack,
  returnNodes,
  useListLent,
  useListOutOfPlace,
} from '@/api/generated/status/status'
import type { LentNodeDto, OutOfPlaceNodeDto } from '@/api/generated/model'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useOutOfPlaceBadge } from '@/features/shell/out-of-place-badge-context'
import { runWithUndo } from '@/lib/run-with-undo'
import { cn } from '@/lib/utils'

import { AllInPlace } from './all-in-place'
import { LentSection } from './lent-section'
import { OutOfPlaceSection } from './out-of-place-section'
import { OutOfPlaceSkeleton } from './out-of-place-skeleton'
import { PullIndicator } from '@/components/pull-indicator'
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh'

const LENT_TYPES = ['emprestado', 'fora_de_casa'] as const

function subtitleOf(count: number, lentCount: number) {
  const parts = [
    count === 1 && '1 item fora do lugar',
    count > 1 && `${count} itens fora do lugar`,
    lentCount > 0 && `${lentCount} emprestado ou fora de casa`,
  ].filter(Boolean)
  if (lentCount > 1) {
    parts[parts.length - 1] = `${lentCount} emprestados ou fora de casa`
  }
  return parts.join(' · ') || 'Tudo no lugar'
}

/** Tela "Fora do lugar": vencidos no topo, depois o resto; "Guardei" com Desfazer. */
export function OutOfPlaceScreen() {
  const query = useListOutOfPlace({
    query: {
      select: (response) => (response.status === 200 ? response.data : []),
    },
  })
  const lentQuery = useListLent({
    query: {
      select: (response) => (response.status === 200 ? response.data : []),
    },
  })
  const { count } = useOutOfPlaceBadge()
  // cards já guardados: saem na hora, sem esperar a releitura da lista
  const [stored, setStored] = useState<number[]>([])
  const isPending = query.isPending || lentQuery.isPending
  const error = query.error ?? lentQuery.error
  const isFetching = query.isFetching || lentQuery.isFetching
  const refetch = () => Promise.all([query.refetch(), lentQuery.refetch()])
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

  const giveBack = (node: LentNodeDto) => {
    setStored((ids) => [...ids, node.id])
    void runWithUndo(
      returnNodes({ nodeIds: [node.id] }),
      `“${node.name}” voltou.`,
    ).then(() => setStored((ids) => ids.filter((id) => id !== node.id)))
  }

  const lent = (lentQuery.data ?? []).filter(
    (node) => !stored.includes(node.id),
  )
  const nodes = (query.data ?? []).filter((node) => !stored.includes(node.id))
  const overdue = nodes.filter((node) => node.isOverdue)
  const recent = nodes.filter((node) => !node.isOverdue)

  return (
    <main>
      <PageHeader
        title="Fora do lugar"
        subtitle={
          isPending ? (
            <Skeleton className="mt-0.5 h-4 w-32" />
          ) : (
            subtitleOf(count, lent.length)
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

      {isPending ? (
        <OutOfPlaceSkeleton />
      ) : error ? (
        <EmptyState
          icon={CloudOff}
          title="Não foi possível carregar"
          description={error.message}
          action={
            <Button onClick={() => void refetch()}>Tentar de novo</Button>
          }
          className="pt-16"
        />
      ) : nodes.length === 0 && lent.length === 0 ? (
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
            {LENT_TYPES.map((type) => {
              const group = lent.filter((node) => node.type === type)
              return (
                group.length > 0 && (
                  <LentSection
                    key={type}
                    type={type}
                    nodes={group}
                    onReturn={giveBack}
                  />
                )
              )
            })}
          </AnimatePresence>
        </div>
      )}
    </main>
  )
}
