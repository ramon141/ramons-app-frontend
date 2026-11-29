import { ArrowRight } from 'lucide-react'
import { motion } from 'motion/react'

import type { HistoryEntryDto } from '@/api/generated/model'
import dayjs from '@/lib/dayjs'
import { slideUp, useMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

import { getHistoryAction } from './history-actions'

function Value({ text, strike }: { text: string | null; strike?: boolean }) {
  return (
    <span className={cn(strike && 'text-muted-foreground line-through')}>
      {text ?? '—'}
    </span>
  )
}

/** Um evento da linha do tempo: ponto colorido, frase, detalhes e data/hora. */
export function HistoryEntry({
  entry,
  last,
}: {
  entry: HistoryEntryDto
  last: boolean
}) {
  const { variants } = useMotion()
  const style = getHistoryAction(entry.action)
  const Icon = style.icon
  const when = dayjs(entry.at)
  // o caminho só aparece à parte se a frase não o trouxer
  const showPaths =
    !!entry.newPath && !entry.description.includes(entry.newPath)

  return (
    <motion.li variants={variants(slideUp)} className="relative flex gap-3">
      {!last && (
        <span
          aria-hidden
          className="absolute top-10 bottom-0 left-5 w-px -translate-x-1/2 bg-border"
        />
      )}
      <span
        className={cn(
          'z-10 flex size-10 shrink-0 items-center justify-center rounded-full',
          style.tone,
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1 pb-5">
        <p className="text-sm leading-snug font-medium">{entry.description}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          <time dateTime={entry.at}>
            {when.format('DD/MM/YYYY [às] HH:mm')}
          </time>{' '}
          · {when.fromNow()}
        </p>

        {showPaths && (
          <p className="mt-2 rounded-lg bg-muted px-3 py-2 text-xs">
            <Value text={entry.oldPath} strike />
            <ArrowRight className="mx-1 inline size-3" aria-hidden />
            <Value text={entry.newPath} />
          </p>
        )}

        {entry.changes.length > 0 && (
          <ul className="mt-2 space-y-1.5">
            {entry.changes.map((change) => (
              <li
                key={change.field}
                className="rounded-lg bg-muted px-3 py-2 text-xs"
              >
                <span className="font-medium">{change.label}: </span>
                <Value text={change.before} strike />
                <ArrowRight className="mx-1 inline size-3" aria-hidden />
                <Value text={change.after} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </motion.li>
  )
}
