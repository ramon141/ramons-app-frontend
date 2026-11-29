import { History, Search, X } from 'lucide-react'

import { EmptyState } from '@/components/empty-state'
import { Button } from '@/components/ui/button'

type SearchInitialProps = {
  recent: string[]
  onPick: (term: string) => void
  onRemove: (term: string) => void
  onClear: () => void
}

/** Estado inicial: convite à busca e as buscas recentes (se houver). */
export function SearchInitial({
  recent,
  onPick,
  onRemove,
  onClear,
}: SearchInitialProps) {
  return (
    <div>
      {recent.length > 0 && (
        <section aria-label="Buscas recentes" className="mb-section">
          <div className="mb-1 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-muted-foreground">
              Buscas recentes
            </h2>
            <Button
              variant="ghost"
              size="sm"
              className="min-h-tap"
              onClick={onClear}
            >
              Limpar
            </Button>
          </div>
          <ul>
            {recent.map((term) => (
              <li key={term} className="flex items-center">
                <button
                  type="button"
                  onClick={() => onPick(term)}
                  className="flex min-h-tap min-w-0 flex-1 items-center gap-3 rounded-lg text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <History
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  <span className="truncate">{term}</span>
                </button>
                <button
                  type="button"
                  aria-label={`Remover “${term}”`}
                  onClick={() => onRemove(term)}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <EmptyState
        icon={Search}
        title="Encontre qualquer coisa"
        description="Digite um nome ou escolha uma etiqueta. Acentos e maiúsculas não importam."
        className="pt-8"
      />
    </div>
  )
}
