import { Archive } from 'lucide-react'
import { motion } from 'motion/react'

import type { NodeDetailDto } from '@/api/generated/model'
import { ExpandablePhoto } from '@/components/expandable-photo'
import { TagChip } from '@/components/tag-chip'
import { CheckFlash } from '@/features/status/check-flash'
import { fade, slideUp, stagger, useMotion } from '@/lib/motion'

import { ItemStatus } from './item-status'

function TextBlock({ title, text }: { title: string; text: string }) {
  return (
    <div className="space-y-1">
      <h2 className="text-sm font-semibold text-muted-foreground">{title}</h2>
      <p className="text-sm whitespace-pre-line">{text}</p>
    </div>
  )
}

/** Foto grande, quantidade, status, etiquetas, descrição e observações. */
export function ItemDetails({
  item,
  action,
}: {
  item: NodeDetailDto
  /** Botão principal ("Tirei do lugar"), logo abaixo da foto. */
  action: React.ReactNode
}) {
  const { variants } = useMotion()
  const showQuantity = item.hasQuantity && item.quantity !== null

  return (
    <motion.section
      variants={variants(stagger)}
      initial="hidden"
      animate="visible"
      aria-label="Sobre o item"
      className="space-y-4 px-page pb-section"
    >
      <motion.div variants={variants(fade)} className="relative">
        <ExpandablePhoto
          src={item.photoUrl}
          thumbSrc={item.thumbUrl}
          alt={`Foto de ${item.name}`}
          kind="item"
          nodeId={item.id}
          className="aspect-[4/3] rounded-2xl shadow-md"
        />
        <CheckFlash status={item.status} />
      </motion.div>

      <motion.div variants={variants(slideUp)}>{action}</motion.div>

      <motion.div variants={variants(slideUp)} className="space-y-3">
        {(showQuantity || item.isContainer) && (
          <div className="flex flex-wrap items-center gap-2">
            {showQuantity && (
              <span className="rounded-full bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">
                Quantidade: {item.quantity}
              </span>
            )}
            {item.isContainer && (
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm">
                <Archive className="size-4" aria-hidden /> Guarda coisas
              </span>
            )}
          </div>
        )}

        <ItemStatus item={item} />

        {item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <TagChip key={tag.id} name={tag.name} color={tag.color} />
            ))}
          </div>
        )}

        {item.description && (
          <TextBlock title="Descrição" text={item.description} />
        )}
        {item.notes && <TextBlock title="Observações" text={item.notes} />}
      </motion.div>
    </motion.section>
  )
}
