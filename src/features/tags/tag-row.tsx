import { Pencil, Trash2 } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router'

import type { TagDto } from '@/api/generated/model'
import { TagChip } from '@/components/tag-chip'
import { Button } from '@/components/ui/button'
import { slideUp, useMotion } from '@/lib/motion'

type TagRowProps = {
  tag: TagDto
  onEdit: (tag: TagDto) => void
  onDelete: (tag: TagDto) => void
}

function usesLabel(count: number) {
  if (count === 0) return 'Sem uso'
  return count === 1 ? '1 uso' : `${count} usos`
}

/** Etiqueta: toque abre a busca por ela; editar e excluir ao lado. */
export function TagRow({ tag, onEdit, onDelete }: TagRowProps) {
  const { variants } = useMotion()

  return (
    <motion.li
      variants={variants(slideUp)}
      exit={{
        opacity: 0,
        scale: 0.94,
        height: 0,
        paddingBottom: 0,
        overflow: 'hidden',
        transition: { duration: 0.25 },
      }}
      className="pb-2"
    >
      <div className="flex items-center rounded-xl border bg-card pl-3 shadow-sm">
        <Link
          to={`/buscar?tags=${tag.id}`}
          draggable={false}
          aria-label={`Buscar pela etiqueta ${tag.name}`}
          className="flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <TagChip
            name={tag.name}
            color={tag.color}
            className="px-3 py-1 text-sm"
          />
          <span className="shrink-0 text-xs text-muted-foreground">
            {usesLabel(tag.usageCount)}
          </span>
        </Link>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Editar ${tag.name}`}
          onClick={() => onEdit(tag)}
        >
          <Pencil />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Excluir ${tag.name}`}
          className="text-destructive hover:text-destructive"
          onClick={() => onDelete(tag)}
        >
          <Trash2 />
        </Button>
      </div>
    </motion.li>
  )
}
