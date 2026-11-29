import { Search, X } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { Input } from '@/components/ui/input'

type SearchBarProps = {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  /** Foco automático ao abrir (não com busca já preenchida, para não abrir o teclado ao voltar). */
  autoFocus: boolean
}

/** Campo grande de busca, com limpar. */
export function SearchBar({
  value,
  onChange,
  onSubmit,
  autoFocus,
}: SearchBarProps) {
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (autoFocus) input.current?.focus()
  }, [autoFocus])

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
        input.current?.blur()
      }}
      className="relative"
    >
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        ref={input}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        maxLength={200}
        aria-label="Buscar itens e lugares"
        placeholder="Buscar itens e lugares"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 rounded-xl bg-card pr-12 pl-10 text-base [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          aria-label="Limpar busca"
          onClick={() => {
            onChange('')
            input.current?.focus()
          }}
          className="absolute top-1/2 right-0.5 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <X className="size-5" aria-hidden />
        </button>
      )}
    </form>
  )
}
