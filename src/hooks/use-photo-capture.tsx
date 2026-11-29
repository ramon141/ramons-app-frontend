import { useCallback, useEffect, useRef, useState } from 'react'

import type { StoredPhotoDto } from '@/api/generated/model'
import { usePhotoPicker, type PickedPhoto } from '@/hooks/use-photo-picker'
import { getUploadErrorMessage, uploadPhotoBlob } from '@/lib/photo-upload'

export type PhotoCaptureStatus = 'idle' | 'preparing' | 'uploading' | 'error'

export type PhotoCaptureOptions = {
  /** Chamado ao concluir o envio (`StoredPhoto`) ou ao limpar (`null`). */
  onChange?: (result: StoredPhotoDto | null) => void
  /** Chamado assim que uma foto é recortada e confirmada (antes do envio). */
  onPick?: () => void
}

/**
 * Câmera/galeria → recorte → compressão → upload. Pode ser reaberto várias
 * vezes (cadastro em sequência): cada nova foto cancela o envio anterior e
 * libera os object URLs. Renderize `portal` uma vez.
 */
export function usePhotoCapture({
  onChange,
  onPick,
}: PhotoCaptureOptions = {}) {
  const [result, setResult] = useState<StoredPhotoDto | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onChangeRef = useRef(onChange)
  const onPickRef = useRef(onPick)
  const [failedBlob, setFailedBlob] = useState<Blob | null>(null)
  const controller = useRef<AbortController | null>(null)
  const previewRef = useRef<string | null>(null)

  useEffect(() => {
    onChangeRef.current = onChange
    onPickRef.current = onPick
  })

  const setPreview = useCallback((url: string | null) => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    previewRef.current = url
    setPreviewUrl(url)
  }, [])

  const cancelUpload = useCallback(() => {
    controller.current?.abort()
    controller.current = null
  }, [])

  const upload = useCallback(
    async (blob: Blob) => {
      cancelUpload()
      const current = new AbortController()
      controller.current = current
      setFailedBlob(null)
      setError(null)
      setUploading(true)
      try {
        const stored = await uploadPhotoBlob(blob, current.signal)
        if (current.signal.aborted) return
        setResult(stored)
        onChangeRef.current?.(stored)
      } catch (caught) {
        if (current.signal.aborted) return
        setFailedBlob(blob)
        setError(
          getUploadErrorMessage(
            caught instanceof Error ? caught : new Error('desconhecido'),
          ),
        )
      } finally {
        if (controller.current === current) {
          controller.current = null
          setUploading(false)
        }
      }
    },
    [cancelUpload],
  )

  function handlePick(photo: PickedPhoto) {
    setPreview(photo.previewUrl)
    setResult(null)
    onChangeRef.current?.(null) // a foto anterior deixa de valer
    onPickRef.current?.()
    void upload(photo.blob)
  }

  const picker = usePhotoPicker({ onPick: handlePick, onError: setError })

  const reset = useCallback(() => {
    cancelUpload()
    setFailedBlob(null)
    setUploading(false)
    setError(null)
    setResult(null)
    setPreview(null)
    onChangeRef.current?.(null)
  }, [cancelUpload, setPreview])

  /** Reenvia a última foto recortada (após erro de rede, por exemplo). */
  const retry = useCallback(() => {
    if (failedBlob) void upload(failedBlob)
  }, [upload, failedBlob])

  // Ao desmontar: cancela o envio e libera a prévia.
  useEffect(
    () => () => {
      controller.current?.abort()
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    },
    [],
  )

  const status: PhotoCaptureStatus = picker.preparing
    ? 'preparing'
    : uploading
      ? 'uploading'
      : error
        ? 'error'
        : 'idle'

  return {
    pickFromCamera: picker.openCamera,
    pickFromGallery: picker.openGallery,
    uploading,
    result,
    reset,
    retry,
    status,
    error,
    previewUrl,
    canRetry: failedBlob !== null,
    portal: picker.portal,
  }
}
