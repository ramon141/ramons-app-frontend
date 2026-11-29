import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

import type { PendingPlaceDto } from '@/api/generated/model'
import { useUpdateNode } from '@/api/generated/nodes/nodes'
import { invalidateAfterTreeChange, invalidateNode } from '@/api/query-keys'
import { usePhotoCapture } from '@/hooks/use-photo-capture'
import { getErrorMessageFromRequest } from '@/lib/request-error'
import { toastPromise } from '@/lib/toast-promise'

/**
 * "Adicionar foto" de um lugar pendente: câmera → recorte → envio → salva no
 * lugar (`PATCH /nodes/{id}` com as chaves). Uma captura serve a lista toda;
 * `busyId` diz qual linha está ocupada.
 */
export function usePendingPhoto() {
  const target = useRef<PendingPlaceDto | null>(null)
  const [targetId, setTargetId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const { mutateAsync } = useUpdateNode()

  const capture = usePhotoCapture({
    onChange: (stored) => {
      const place = target.current
      if (!stored || !place) return
      setSaving(true)
      toastPromise(
        mutateAsync({
          id: place.id,
          data: { photoKey: stored.photoKey, thumbKey: stored.thumbKey },
        })
          .then(async (response) => {
            await Promise.all([
              invalidateAfterTreeChange(),
              invalidateNode(place.id),
            ])
            return response
          })
          .finally(() => {
            target.current = null
            setTargetId(null)
            setSaving(false)
            capture.reset()
          }),
        {
          loading: 'Salvando foto…',
          success: () => `Foto salva em “${place.name}”.`,
          error: getErrorMessageFromRequest,
        },
      )
    },
  })
  const { error, status } = capture

  useEffect(() => {
    if (!error) return
    toast.error(error)
    target.current = null
  }, [error])

  // cancelar a câmera/recorte deixa a captura ociosa: a linha volta ao normal
  const working = status === 'preparing' || status === 'uploading' || saving

  return {
    portal: capture.portal,
    busyId: working ? targetId : null,
    start: (place: PendingPlaceDto) => {
      target.current = place
      setTargetId(place.id)
      capture.pickFromCamera()
    },
  }
}
