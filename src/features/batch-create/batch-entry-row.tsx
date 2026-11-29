import { AlertCircle, Check, Loader2, RefreshCw, Trash2 } from 'lucide-react'
import { motion } from 'motion/react'

import { Button } from '@/components/ui/button'
import { slideUp, useMotion } from '@/lib/motion'

import type { BatchEntry } from './batch-entry'

type BatchEntryRowProps = {
  entry: BatchEntry
  onRetry: (id: number) => void
  onDiscard: (id: number) => void
}

const STATUS_TEXT = {
  uploading: 'Enviando a foto…',
  saving: 'Salvando…',
  saved: 'Salvo',
} as const

/** Linha da lista: miniatura, nome, andamento e, se falhou, tentar de novo/descartar. */
export function BatchEntryRow({
  entry,
  onRetry,
  onDiscard,
}: BatchEntryRowProps) {
  const { variants } = useMotion()
  const failed = entry.status === 'error'

  return (
    <motion.li
      layout
      variants={variants(slideUp)}
      initial="hidden"
      animate="visible"
      className="flex items-center gap-3 rounded-xl border bg-card p-2"
    >
      <img
        src={entry.thumbUrl}
        alt=""
        className="size-12 shrink-0 rounded-lg bg-muted object-cover"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{entry.name}</p>
        {entry.status === 'error' ? (
          <p
            role="alert"
            className="flex items-start gap-1 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            {entry.error}
          </p>
        ) : (
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            {entry.status === 'saved' ? (
              <Check className="size-4 text-primary" aria-hidden />
            ) : (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            )}
            {STATUS_TEXT[entry.status]}
            {entry.insideName && ` · dentro de ${entry.insideName}`}
          </p>
        )}
      </div>
      {failed && (
        <div className="flex shrink-0">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={`Tentar de novo: ${entry.name}`}
            onClick={() => onRetry(entry.id)}
          >
            <RefreshCw aria-hidden />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Descartar: ${entry.name}`}
            onClick={() => onDiscard(entry.id)}
          >
            <Trash2 aria-hidden />
          </Button>
        </div>
      )}
    </motion.li>
  )
}
