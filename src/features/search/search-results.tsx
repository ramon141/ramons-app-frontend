import { CloudOff, SearchX } from 'lucide-react'
import { motion } from 'motion/react'

import { EmptyState } from '@/components/empty-state'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll'
import { stagger, useMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

import { SearchResultRow } from './search-result-row'
import { SearchSkeleton } from './search-skeleton'
import type { useSearchResults } from './use-search-results'

type SearchResultsProps = {
  query: ReturnType<typeof useSearchResults>
  term: string
  onOpen: () => void
  onClearFilters: () => void
}

/** Lista de resultados: carregando, erro, nada encontrado e scroll infinito. */
export function SearchResults({
  query,
  term,
  onOpen,
  onClearFilters,
}: SearchResultsProps) {
  const { variants } = useMotion()
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query
  const sentinel = useInfiniteScroll(
    () => void fetchNextPage(),
    hasNextPage && !isFetchingNextPage && !query.isPlaceholderData,
  )

  if (query.isPending) return <SearchSkeleton />
  if (query.isError) {
    return (
      <EmptyState
        icon={CloudOff}
        title="Não foi possível buscar"
        description={query.error.message}
        action={
          <Button onClick={() => void query.refetch()}>Tentar de novo</Button>
        }
      />
    )
  }

  const items = query.data.pages.flatMap((page) => page.items)
  const total = query.data.pages[0]?.total ?? 0

  if (items.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title={term ? `Nada encontrado para “${term}”` : 'Nada encontrado'}
        description="Tente outras palavras ou tire algum filtro."
        action={
          <Button variant="outline" onClick={onClearFilters}>
            Limpar filtros
          </Button>
        }
      />
    )
  }

  return (
    <div
      className={cn(
        'transition-opacity',
        query.isPlaceholderData && 'opacity-60',
      )}
    >
      <p className="mb-2 text-sm text-muted-foreground" aria-live="polite">
        {total === 1 ? '1 resultado' : `${total} resultados`}
      </p>
      <motion.ul
        variants={variants(stagger)}
        initial="hidden"
        animate="visible"
        className="space-y-2 md:grid md:grid-cols-2 md:gap-2 md:space-y-0"
      >
        {items.map((node) => (
          <SearchResultRow
            key={node.id}
            node={node}
            query={term}
            onOpen={onOpen}
          />
        ))}
      </motion.ul>
      {hasNextPage && (
        <div ref={sentinel} className="space-y-2 pt-2" aria-hidden>
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      )}
    </div>
  )
}
