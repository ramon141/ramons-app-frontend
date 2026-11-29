import { Plus, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import type { Variants } from 'motion/react'
import { useState } from 'react'
import type { KeyboardEvent } from 'react'

import { useListTags } from '@/api/generated/tags/tags'
import { TagChip } from '@/components/tag-chip'
import { TagColorPicker } from '@/components/tag-color-picker'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { LabelColor } from '@/lib/label-colors'
import { scaleIn, useMotion } from '@/lib/motion'
import { normalizeTagName } from '@/lib/tags'
import type { TagSelection } from '@/lib/tags'

const MAX_NAME_LENGTH = 50
const MAX_SUGGESTIONS = 12

type TagSelectorProps = {
  value: TagSelection
  onChange: (value: TagSelection) => void
  className?: string
}

/**
 * Seletor de etiquetas: busca nas existentes e cria na hora (nome + cor).
 * Compatível com react-hook-form via `Controller`. Enter no campo escolhe a
 * etiqueta igual ao texto ou cria uma nova, sem enviar o formulário.
 */
export function TagSelector({ value, onChange, className }: TagSelectorProps) {
  const { variants } = useMotion()
  const [query, setQuery] = useState('')
  const [color, setColor] = useState<LabelColor>('azul')
  const tags = useListTags({
    query: {
      select: (response) => (response.status === 200 ? response.data : []),
    },
  })

  const wanted = normalizeTagName(query)
  const chosen = new Set([
    ...value.existing.map((tag) => normalizeTagName(tag.name)),
    ...value.created.map((tag) => normalizeTagName(tag.name)),
  ])
  const matches = (tags.data ?? []).filter(
    (tag) =>
      !chosen.has(normalizeTagName(tag.name)) &&
      normalizeTagName(tag.name).includes(wanted),
  )
  const exact = (tags.data ?? []).find(
    (tag) => normalizeTagName(tag.name) === wanted,
  )
  const canCreate = wanted !== '' && !exact && !chosen.has(wanted)

  function reset() {
    setQuery('')
  }

  function addExisting(tag: (typeof matches)[number]) {
    onChange({
      ...value,
      existing: [
        ...value.existing,
        { id: tag.id, name: tag.name, color: tag.color },
      ],
    })
    reset()
  }

  function create() {
    onChange({
      ...value,
      created: [...value.created, { name: query.trim(), color }],
    })
    reset()
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') return
    event.preventDefault() // não envia o formulário do item
    if (!wanted) return
    if (exact && !chosen.has(wanted)) addExisting(exact)
    else if (canCreate) create()
  }

  return (
    <div className={className}>
      <ul
        className="flex flex-wrap gap-2 empty:hidden"
        aria-label="Etiquetas escolhidas"
      >
        <AnimatePresence initial={false}>
          {value.existing.map((tag) => (
            <SelectedChip
              key={`id-${tag.id}`}
              name={tag.name}
              color={tag.color}
              variants={variants(scaleIn)}
              onRemove={() =>
                onChange({
                  ...value,
                  existing: value.existing.filter((item) => item.id !== tag.id),
                })
              }
            />
          ))}
          {value.created.map((tag) => (
            <SelectedChip
              key={`new-${tag.name}`}
              name={tag.name}
              color={tag.color}
              isNew
              variants={variants(scaleIn)}
              onRemove={() =>
                onChange({
                  ...value,
                  created: value.created.filter(
                    (item) => item.name !== tag.name,
                  ),
                })
              }
            />
          ))}
        </AnimatePresence>
      </ul>

      <Input
        value={query}
        onChange={(event) =>
          setQuery(event.target.value.slice(0, MAX_NAME_LENGTH))
        }
        onKeyDown={onKeyDown}
        placeholder="Buscar ou criar etiqueta"
        enterKeyHint="done"
        autoComplete="off"
        aria-label="Buscar ou criar etiqueta"
        className="mt-2"
      />

      {tags.isError && (
        <p className="mt-2 text-sm text-muted-foreground">
          Não foi possível carregar as etiquetas existentes, mas você ainda pode
          criar novas.
        </p>
      )}

      {matches.length > 0 && (wanted !== '' || value.existing.length === 0) && (
        <ul
          aria-label="Etiquetas existentes"
          className="mt-2 flex flex-wrap gap-2"
        >
          {matches.slice(0, MAX_SUGGESTIONS).map((tag) => (
            <li key={tag.id}>
              <button
                type="button"
                onClick={() => addExisting(tag)}
                className="flex min-h-9 items-center rounded-full"
                aria-label={`Adicionar etiqueta ${tag.name}`}
              >
                <TagChip
                  name={tag.name}
                  color={tag.color}
                  className="px-3 py-1 text-sm"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      {canCreate && (
        <div className="mt-2 rounded-xl border bg-muted/40 p-3">
          <p className="text-sm font-medium">Criar etiqueta “{query.trim()}”</p>
          <TagColorPicker value={color} onChange={setColor} />
          <Button type="button" variant="secondary" onClick={create}>
            <Plus aria-hidden /> Criar etiqueta
          </Button>
        </div>
      )}
    </div>
  )
}

type SelectedChipProps = {
  name: string
  color: string
  isNew?: boolean
  onRemove: () => void
  variants: Variants
}

function SelectedChip({
  name,
  color,
  isNew,
  onRemove,
  variants,
}: SelectedChipProps) {
  return (
    <motion.li
      layout
      variants={variants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="flex items-center"
    >
      <TagChip name={name} color={color} className="py-1 pr-1 pl-3 text-sm">
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remover etiqueta ${name}${isNew ? ' (nova)' : ''}`}
          className="relative flex size-6 items-center justify-center rounded-full after:absolute after:-inset-2.5 hover:bg-foreground/10"
        >
          <X className="size-3.5" aria-hidden />
        </button>
      </TagChip>
    </motion.li>
  )
}
