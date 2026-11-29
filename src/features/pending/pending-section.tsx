import { AnimatePresence, motion } from 'motion/react'
import type { LucideIcon } from 'lucide-react'

import type { PendingPlaceDto } from '@/api/generated/model'
import { fade, stagger, useMotion } from '@/lib/motion'

import { PendingRow } from './pending-row'

type PendingSectionProps = {
  title: string
  icon: LucideIcon
  places: PendingPlaceDto[]
  onAddPhoto?: (place: PendingPlaceDto) => void
  busyId: number | null
}

/** Grupo de pendências com título e contagem; some inteiro quando esvazia. */
export function PendingSection({
  title,
  icon: Icon,
  places,
  onAddPhoto,
  busyId,
}: PendingSectionProps) {
  const { variants } = useMotion()

  return (
    <motion.section
      variants={variants(fade)}
      initial="hidden"
      animate="visible"
      exit="exit"
      aria-label={title}
    >
      <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        <Icon className="size-4" aria-hidden />
        {title}
        <span className="rounded-full bg-muted px-2 text-xs">
          {places.length}
        </span>
      </h2>
      <motion.ul
        variants={variants(stagger)}
        initial="hidden"
        animate="visible"
        className="md:grid md:grid-cols-2 md:items-start md:gap-x-3"
      >
        <AnimatePresence initial={false}>
          {places.map((place) => (
            <PendingRow
              key={place.id}
              place={place}
              onAddPhoto={onAddPhoto}
              busy={busyId === place.id}
            />
          ))}
        </AnimatePresence>
      </motion.ul>
    </motion.section>
  )
}
