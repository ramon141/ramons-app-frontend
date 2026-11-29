import { CloudOff, History, RefreshCw } from 'lucide-react'
import { motion } from 'motion/react'
import { useMemo } from 'react'

import { useListRecent } from '@/api/generated/history/history'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { PullIndicator } from '@/components/pull-indicator'
import { Button } from '@/components/ui/button'
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh'
import { stagger, useMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

import { groupByDay } from './recent-groups'
import { RecentRow } from './recent-row'
import { RecentSkeleton } from './recent-skeleton'

const LIMIT = 50

/** Tela "Recentes": últimas ações nos nós, agrupadas por dia. */
export function RecentScreen() {
  const query = useListRecent(
    { limit: LIMIT },
    {
      query: {
        select: (response) => (response.status === 200 ? response.data : []),
      },
    },
  )
  const { variants } = useMotion()
  const { refetch, isFetching } = query
  const pull = usePullToRefresh(async () => {
    await refetch()
  })
  const groups = useMemo(() => groupByDay(query.data ?? []), [query.data])

  return (
    <main>
      <PageHeader
        title="Recentes"
        subtitle="O que mudou por último"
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
        <RecentSkeleton />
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
      ) : groups.length === 0 ? (
        <EmptyState
          icon={History}
          title="Nada por aqui ainda"
          description="Cadastre, mova ou guarde algo e o movimento aparece aqui."
          className="pt-16"
        />
      ) : (
        <div className="space-y-section px-page pb-section">
          {groups.map((group) => (
            <section key={group.key} aria-label={group.title}>
              <h2 className="mb-2 text-sm font-semibold text-muted-foreground">
                {group.title}
              </h2>
              <motion.ul
                variants={variants(stagger)}
                initial="hidden"
                animate="visible"
                className="space-y-2 md:grid md:grid-cols-2 md:gap-2 md:space-y-0"
              >
                {group.nodes.map((node) => (
                  <RecentRow key={node.id} node={node} />
                ))}
              </motion.ul>
            </section>
          ))}
        </div>
      )}
    </main>
  )
}
