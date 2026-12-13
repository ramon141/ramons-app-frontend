import { AnimatePresence } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { toast } from 'sonner'

import type { NodeRefDto } from '@/api/generated/model'
import { invalidateAfterTreeChange } from '@/api/query-keys'
import { usePhotoPicker } from '@/hooks/use-photo-picker'
import type { PickedPhoto } from '@/hooks/use-photo-picker'

import { BatchCreateScreen } from './batch-create-screen'
import { savedContainers } from './batch-entry'
import type { BatchDraft, ParentChoice } from './batch-entry'
import { useBatchQueue } from './use-batch-queue'

const NO_PARENT: ParentChoice = { nodeId: null, name: null }

function savedMessage(count: number) {
  return count === 1 ? '1 item cadastrado.' : `${count} itens cadastrados.`
}

/**
 * Cadastro em sequência dentro de `parentId`: câmera → recorte → nome →
 * "Salvar e próximo" (a câmera abre de novo) sem sair da tela. Envio e
 * criação rodam em segundo plano. Devolve `open` (chame num toque, para a
 * câmera poder abrir) e `node` (renderize uma vez).
 */
export function useBatchCreate(
  parentId: number,
  /** Lugar/item onde se cadastra: nome e caminho (para "Guardar dentro de"). */
  parent?: { name: string; path: NodeRefDto[] },
): {
  open: () => void
  node: ReactNode
} {
  const [isOpen, setIsOpen] = useState(false)
  const [current, setCurrent] = useState<PickedPhoto | null>(null)
  const [finishing, setFinishing] = useState(false)
  const [lastParent, setLastParent] = useState<ParentChoice>(NO_PARENT)
  const currentRef = useRef<PickedPhoto | null>(null)
  const finishingRef = useRef(false)

  const setCurrentPhoto = useCallback((photo: PickedPhoto | null) => {
    if (currentRef.current) URL.revokeObjectURL(currentRef.current.previewUrl)
    currentRef.current = photo
    setCurrent(photo)
  }, [])

  const setFinishingFlag = useCallback((value: boolean) => {
    finishingRef.current = value
    setFinishing(value)
  }, [])

  const queueRef = useRef<ReturnType<typeof useBatchQueue> | null>(null)

  /** Fecha a sessão; o lugar já mostra os novos itens (invalidação). */
  const close = useCallback(() => {
    const saved = queueRef.current?.reset() ?? 0
    setCurrentPhoto(null)
    setFinishingFlag(false)
    setIsOpen(false)
    if (saved > 0) {
      void invalidateAfterTreeChange()
      toast.success(savedMessage(saved))
    }
  }, [setCurrentPhoto, setFinishingFlag])

  const settle = useCallback(() => {
    if (!finishingRef.current) return
    const counts = queueRef.current?.getCounts()
    if (!counts || counts.pending > 0) return
    if (counts.failed > 0) {
      setFinishingFlag(false)
      toast.error('Alguns itens não foram salvos. Tente de novo ou descarte.')
      return
    }
    close()
  }, [close, setFinishingFlag])

  const queue = useBatchQueue(parentId, {
    onIdle: settle,
    onLeave: (saved) => {
      void invalidateAfterTreeChange()
      toast.success(savedMessage(saved))
    },
  })
  useEffect(() => {
    queueRef.current = queue
  })

  const picker = usePhotoPicker({
    onPick: setCurrentPhoto,
    onError: (message) => toast.error(message),
  })

  function open() {
    queue.reset()
    setCurrentPhoto(null)
    setLastParent(NO_PARENT)
    setFinishingFlag(false)
    setIsOpen(true)
    picker.openCamera() // no mesmo toque que abriu o "+"
  }

  /** Entrega a foto atual à fila (que passa a cuidar do object URL). */
  function save(draft: BatchDraft, andFinish: boolean) {
    const photo = currentRef.current
    if (!photo) return
    setLastParent({ nodeId: draft.parentNodeId, name: draft.parentName })
    queue.add({ ...draft, blob: photo.blob, previewUrl: photo.previewUrl })
    currentRef.current = null
    setCurrent(null)
    if (andFinish) finish()
    else picker.openCamera() // sem trocar de tela: a câmera abre de novo
  }

  function finish() {
    setFinishingFlag(true)
    settle()
  }

  /** Descarta a foto em edição e conclui; o que já está na fila continua. */
  function discardCurrentAndFinish() {
    setCurrentPhoto(null)
    finish()
  }

  const place = {
    id: parentId,
    name: parent?.name ?? 'Este lugar',
    path: parent?.path ?? [],
  }

  const node = (
    <>
      {picker.portal}
      {createPortal(
        // no body: o z-index da transição de tela prenderia a tela sob as abas
        <AnimatePresence>
          {isOpen && (
            <BatchCreateScreen
              key="batch"
              entries={queue.entries}
              counts={queue.counts}
              current={current}
              place={place}
              created={savedContainers(queue.entries)}
              lastParent={lastParent}
              preparing={picker.preparing}
              finishing={finishing}
              onTakePhoto={picker.openCamera}
              onGallery={picker.openGallery}
              onSave={(draft) => save(draft, false)}
              onSaveAndFinish={(draft) => save(draft, true)}
              onFinish={finish}
              onDiscardCurrentAndFinish={discardCurrentAndFinish}
              onRetry={queue.retry}
              onDiscard={queue.discard}
            />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )

  return { open, node }
}
