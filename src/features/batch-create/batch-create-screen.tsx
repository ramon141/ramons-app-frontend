import { Camera, Loader2 } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

import type { NodeRefDto } from '@/api/generated/model'
import { Button } from '@/components/ui/button'
import { useBodyScrollLock } from '@/hooks/use-body-scroll-lock'
import type { PickedPhoto } from '@/hooks/use-photo-picker'
import { slideUp, useMotion } from '@/lib/motion'

import { BatchCurrentForm } from './batch-current-form'
import { BatchEntryRow } from './batch-entry-row'
import { BatchExitSheet } from './batch-exit-sheet'
import { EMPTY_DRAFT } from './batch-entry'
import type {
  BatchDraft,
  BatchEntry,
  CreatedContainer,
  ParentChoice,
  countBy,
} from './batch-entry'

type BatchCreateScreenProps = {
  entries: BatchEntry[]
  counts: ReturnType<typeof countBy>
  current: PickedPhoto | null
  /** Onde o cadastro foi aberto, com o caminho desde a Casa. */
  place: { id: number; name: string; path: NodeRefDto[] }
  created: CreatedContainer[]
  /** Destino do último item salvo (continua escolhido no próximo). */
  lastParent: ParentChoice
  preparing: boolean
  finishing: boolean
  onTakePhoto: () => void
  onGallery: () => void
  onSave: (draft: BatchDraft) => void
  onSaveAndFinish: (draft: BatchDraft) => void
  onFinish: () => void
  onDiscardCurrentAndFinish: () => void
  onRetry: (id: number) => void
  onDiscard: (id: number) => void
}

function counterText(saved: number) {
  return `${saved} ${saved === 1 ? 'cadastrado' : 'cadastrados'}`
}

/** Tela cheia do cadastro em sequência: contador, foto atual e lista. */
export function BatchCreateScreen({
  entries,
  counts,
  current,
  place,
  created,
  lastParent,
  preparing,
  finishing,
  onTakePhoto,
  onGallery,
  onSave,
  onSaveAndFinish,
  onFinish,
  onDiscardCurrentAndFinish,
  onRetry,
  onDiscard,
}: BatchCreateScreenProps) {
  const { variants } = useMotion()
  useBodyScrollLock()
  const isEmpty = entries.length === 0
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [draft, setDraft] = useState<BatchDraft>(EMPTY_DRAFT)

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Cadastro em sequência"
      variants={variants(slideUp)}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="fixed inset-0 z-60 flex flex-col bg-background"
    >
      <header className="flex items-center justify-between gap-3 px-page pt-safe-2 pb-2">
        <div aria-live="polite">
          <h1 className="text-lg font-semibold">{counterText(counts.saved)}</h1>
          <p className="text-sm text-muted-foreground">
            {[
              counts.pending > 0 && `${counts.pending} em andamento`,
              counts.failed > 0 && `${counts.failed} com erro`,
            ]
              .filter(Boolean)
              .join(' · ') || 'Cadastro em sequência'}
          </p>
        </div>
        <Button
          variant={isEmpty ? 'outline' : 'default'}
          onClick={() => (current ? setConfirmOpen(true) : onFinish())}
          disabled={finishing}
        >
          {finishing && <Loader2 className="animate-spin" aria-hidden />}
          {finishing ? 'Concluindo…' : isEmpty ? 'Cancelar' : 'Concluir'}
        </Button>
      </header>

      {/* Uma única área rolável (formulário + lista): ocupa o espaço acima do teclado. */}
      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain pb-safe-4">
        <div className="px-page py-3">
          {current ? (
            <BatchCurrentForm
              key={current.previewUrl}
              photo={current}
              place={place}
              created={created}
              lastParent={lastParent}
              onSave={onSave}
              onSaveAndFinish={onSaveAndFinish}
              onRedo={onTakePhoto}
              onGallery={onGallery}
              onDraftChange={setDraft}
            />
          ) : (
            <Button
              size="lg"
              className="h-16 w-full text-base"
              disabled={preparing || finishing}
              onClick={onTakePhoto}
            >
              {preparing ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : (
                <Camera aria-hidden />
              )}
              {preparing
                ? 'Preparando…'
                : isEmpty
                  ? 'Tirar a primeira foto'
                  : 'Tirar a próxima foto'}
            </Button>
          )}
        </div>

        <ul aria-label="Itens cadastrados" className="space-y-2 px-page">
          <AnimatePresence initial={false}>
            {[...entries].reverse().map((entry) => (
              <BatchEntryRow
                key={entry.id}
                entry={entry}
                onRetry={onRetry}
                onDiscard={onDiscard}
              />
            ))}
          </AnimatePresence>
        </ul>
      </div>

      <BatchExitSheet
        open={confirmOpen && !!current}
        onOpenChange={setConfirmOpen}
        canSave={!!draft.name.trim()}
        onSaveAndExit={() => {
          setConfirmOpen(false)
          onSaveAndFinish({ ...draft, name: draft.name.trim() })
        }}
        onExitWithoutSaving={() => {
          setConfirmOpen(false)
          onDiscardCurrentAndFinish()
        }}
      />
    </motion.div>
  )
}
