import { Check } from 'lucide-react'

import { useListTags } from '@/api/generated/tags/tags'
import { labelColorClasses } from '@/lib/label-colors'
import { cn } from '@/lib/utils'

type TagFilterProps = {
  selected: number[]
  onChange: (ids: number[]) => void
}

/** Chips coloridos das etiquetas: tocar marca/desmarca (o nó precisa ter todas). */
export function TagFilter({ selected, onChange }: TagFilterProps) {
  const tags = useListTags({
    query: {
      select: (response) => (response.status === 200 ? response.data : []),
    },
  })
  if (!tags.data || tags.data.length === 0) return null

  const toggle = (id: number) =>
    onChange(
      selected.includes(id)
        ? selected.filter((item) => item !== id)
        : [...selected, id],
    )

  return (
    <div
      role="group"
      aria-label="Filtrar por etiquetas"
      className="-mx-page no-scrollbar flex gap-2 overflow-x-auto px-page py-1"
    >
      {tags.data.map((tag) => {
        const active = selected.includes(tag.id)
        const colors = labelColorClasses(tag.color)
        return (
          <button
            key={tag.id}
            type="button"
            aria-pressed={active}
            onClick={() => toggle(tag.id)}
            className={cn(
              'inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-shadow outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
              colors.soft,
              active && 'ring-2 ring-foreground/70',
            )}
          >
            {active ? (
              <Check className="size-4" strokeWidth={3} aria-hidden />
            ) : (
              <span
                className={cn('size-2 rounded-full', colors.dot)}
                aria-hidden
              />
            )}
            {tag.name}
          </button>
        )
      })}
    </div>
  )
}
