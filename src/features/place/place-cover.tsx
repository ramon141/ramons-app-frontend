import { motion } from 'motion/react'

import type { NodeDetailDto } from '@/api/generated/model'
import { ExpandablePhoto } from '@/components/expandable-photo'
import { StatusBadge } from '@/components/status-badge'
import { TagChip } from '@/components/tag-chip'
import { CheckFlash } from '@/features/status/check-flash'
import { fade, slideUp, stagger, useMotion } from '@/lib/motion'

/** Capa do lugar: foto grande, selo de status, descrição e etiquetas. */
export function PlaceCover({ place }: { place: NodeDetailDto }) {
  const { variants } = useMotion()

  return (
    <motion.section
      variants={variants(stagger)}
      initial="hidden"
      animate="visible"
      aria-label="Sobre o lugar"
      className="space-y-3 px-page pb-section"
    >
      {(place.photoUrl || !place.isRoot) && (
        <motion.div variants={variants(fade)} className="relative">
          <ExpandablePhoto
            src={place.photoUrl}
            thumbSrc={place.thumbUrl}
            alt={`Foto de ${place.name}`}
            kind="lugar"
            nodeId={place.id}
            className="aspect-[4/3] rounded-2xl shadow-md"
          />
          <CheckFlash status={place.status} />
        </motion.div>
      )}

      <motion.div
        variants={variants(slideUp)}
        className="flex flex-wrap items-center gap-2"
      >
        <StatusBadge
          status={place.status}
          statusSince={place.statusSince}
          effectiveStatus={place.effectiveStatus}
        />
        {place.tags.map((tag) => (
          <TagChip key={tag.id} name={tag.name} color={tag.color} />
        ))}
      </motion.div>

      {place.description && (
        <motion.p
          variants={variants(slideUp)}
          className="text-sm whitespace-pre-line text-muted-foreground"
        >
          {place.description}
        </motion.p>
      )}
    </motion.section>
  )
}
