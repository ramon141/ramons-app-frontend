import { CloudOff, HandHelping, RefreshCw } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

import type { LentNodeDto } from '@/api/generated/model'
import { returnNodes, useListLent } from '@/api/generated/status/status'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { PullIndicator } from '@/components/pull-indicator'
import { SegmentedFilter } from '@/components/segmented-filter'
import { Button } from '@/components/ui/button'
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh'
import { stagger, useMotion } from '@/lib/motion'
import { runWithUndo } from '@/lib/run-with-undo'
import { cn } from '@/lib/utils'

import { LentCard } from './lent-card'
import { LentSkeleton } from './lent-skeleton'

type Filter = 'todos' | LentNodeDto['type']

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'emprestado', label: 'Emprestados' },
  { value: 'fora_de_casa', label: 'Fora de casa' },
]

function subtitleOf(total: number) {
  if (total === 0) return 'Nada fora de casa'
  return total === 1 ? '1 item' : `${total} itens`
}

/** Tela "Emprestados": emprestado e fora de casa, com filtro e "Voltou". */
export function LentScreen() {
  const query = useListLent({
    query: {
      select: (response) => (response.status === 200 ? response.data : []),
    },
  })
  const { variants } = useMotion()
  const [filter, setFilter] = useState<Filter>('todos')
  // devolvidos: saem na hora, sem esperar a releitura da lista
  const [returned, setReturned] = useState<number[]>([])
  const { refetch, isFetching } = query
  const pull = usePullToRefresh(async () => {
    await refetch()
  })

  const giveBack = (node: LentNodeDto) => {
    setReturned((ids) => [...ids, node.id])
    void runWithUndo(
      returnNodes({ nodeIds: [node.id] }),
      `“${node.name}” voltou.`,
    ).then(() => setReturned((ids) => ids.filter((id) => id !== node.id)))
  }

  const all = (query.data ?? []).filter((node) => !returned.includes(node.id))
  const shown = all.filter((node) => filter === 'todos' || node.type === filter)

  return (
    <main>
      <PageHeader
        title="Emprestados"
        subtitle={subtitleOf(all.length)}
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
      <PullIndicator distance={pull.distance} refreshing={pull.refreshing} />

      {query.isPending ? (
        <LentSkeleton />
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
      ) : all.length === 0 ? (
        <EmptyState
          icon={HandHelping}
          title="Nada emprestado"
          description="Tudo está em casa. O que você emprestar ou levar para fora aparece aqui."
          className="pt-16"
        />
      ) : (
        <div className="space-y-3 px-page pb-section">
          <SegmentedFilter
            label="Filtrar por tipo"
            options={FILTERS}
            value={filter}
            onChange={setFilter}
          />
          {shown.length === 0 ? (
            <p className="py-section text-center text-sm text-muted-foreground">
              Nada nesse filtro.
            </p>
          ) : (
            <motion.ul
              key={filter}
              variants={variants(stagger)}
              initial="hidden"
              animate="visible"
              className="md:grid md:grid-cols-2 md:items-start md:gap-x-3"
            >
              <AnimatePresence initial={false}>
                {shown.map((node) => (
                  <LentCard key={node.id} node={node} onReturn={giveBack} />
                ))}
              </AnimatePresence>
            </motion.ul>
          )}
        </div>
      )}
    </main>
  )
}
