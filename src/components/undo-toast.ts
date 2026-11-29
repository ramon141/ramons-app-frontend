import { toast } from 'sonner'

const DEFAULT_DURATION_MS = 6000

type UndoToastParams = {
  message: string
  /** Chamada quando a pessoa toca em "Desfazer". */
  onUndo: () => void
  duration?: number
  undoLabel?: string
}

/** Aviso com botão "Desfazer" por alguns segundos. Devolve o id do toast. */
export function showUndoToast({
  message,
  onUndo,
  duration = DEFAULT_DURATION_MS,
  undoLabel = 'Desfazer',
}: UndoToastParams) {
  return toast(message, {
    duration,
    action: { label: undoLabel, onClick: onUndo },
  })
}
