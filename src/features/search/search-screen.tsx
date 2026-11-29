import { useEffect, useRef, useState } from 'react'

import { PageHeader } from '@/components/page-header'
import { SegmentedFilter } from '@/components/segmented-filter'
import { useDebouncedValue } from '@/hooks/use-debounced-value'

import { SearchBar } from './search-bar'
import { SearchInitial } from './search-initial'
import { SearchResults } from './search-results'
import { TagFilter } from './tag-filter'
import { useRecentSearches } from './use-recent-searches'
import { useSearchResults } from './use-search-results'
import { useSearchState } from './use-search-state'

const DEBOUNCE_MS = 250

const KINDS: { value: 'tudo' | 'item' | 'lugar'; label: string }[] = [
  { value: 'tudo', label: 'Tudo' },
  { value: 'item', label: 'Itens' },
  { value: 'lugar', label: 'Lugares' },
]

/** Aba Buscar: campo, filtros (etiquetas e tipo) e resultados na URL. */
export function SearchScreen() {
  const { q, tags, kind, update } = useSearchState()
  const [text, setText] = useState(q)
  const [startedWithTerm] = useState(() => q.length > 0)
  const debounced = useDebouncedValue(text, DEBOUNCE_MS)
  const recent = useRecentSearches()

  // o termo debounced vai para a URL (replace: o voltar não empilha cada letra)
  // só quando o texto digitado muda: ao sair da aba a URL já é outra e não
  // pode receber o `q` de volta
  const synced = useRef(q)
  useEffect(() => {
    if (debounced === synced.current) return
    synced.current = debounced
    update({ q: debounced })
  }, [debounced, update])

  const term = q.trim()
  const query = useSearchResults({
    q: term || undefined,
    tagIds: tags.length > 0 ? tags.join(',') : undefined,
    kind,
  })
  const active = term.length > 0 || tags.length > 0

  return (
    <main>
      <PageHeader title="Buscar" />
      <div className="space-y-3 px-page pt-1 pb-section">
        <SearchBar
          value={text}
          onChange={setText}
          onSubmit={() => recent.add(text)}
          autoFocus={!startedWithTerm}
        />
        <TagFilter selected={tags} onChange={(ids) => update({ tags: ids })} />
        <SegmentedFilter
          label="Filtrar por tipo"
          options={KINDS}
          value={kind ?? 'tudo'}
          onChange={(value) =>
            update({ kind: value === 'tudo' ? undefined : value })
          }
        />
        {active ? (
          <SearchResults
            query={query}
            term={term}
            onOpen={() => recent.add(term)}
            onClearFilters={() => {
              setText('')
              update({ q: '', tags: [], kind: undefined })
            }}
          />
        ) : (
          <SearchInitial
            recent={recent.terms}
            onPick={setText}
            onRemove={recent.remove}
            onClear={recent.clear}
          />
        )}
      </div>
    </main>
  )
}
