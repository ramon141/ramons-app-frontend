import { MapPin } from 'lucide-react'
import { motion } from 'motion/react'

import type { HistoryEntryDto } from '@/api/generated/model'
import dayjs from '@/lib/dayjs'
import { scaleIn, useMotion } from '@/lib/motion'

/** "Onde isso estava antes?": destaque no topo com o lugar anterior. */
export function HistoryPreviousPlace({ entry }: { entry: HistoryEntryDto }) {
  const { variants } = useMotion()

  return (
    <motion.section
      variants={variants(scaleIn)}
      initial="hidden"
      animate="visible"
      aria-label="Onde estava antes"
      className="flex items-start gap-3 rounded-xl border-2 border-info/40 bg-info-soft p-3 text-info-soft-foreground"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-info text-info-foreground">
        <MapPin className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium">Onde isso estava antes?</p>
        <p className="text-base leading-snug font-semibold break-words">
          {entry.oldPath}
        </p>
        <p className="mt-0.5 text-xs opacity-80">
          Até {dayjs(entry.at).format('DD/MM/YYYY [às] HH:mm')}
        </p>
      </div>
    </motion.section>
  )
}
