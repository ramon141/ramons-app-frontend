import { AnimatePresence } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

import { createPortal } from 'react-dom'

import { PhotoCropper } from '@/components/photo-cropper'
import { normalizePhoto, PhotoFileError } from '@/lib/normalize-photo'

export type PickedPhoto = {
  blob: Blob
  /** Object URL de prévia; quem recebe deve chamar `URL.revokeObjectURL`. */
  previewUrl: string
}

type Source = 'camera' | 'gallery'

type UsePhotoPickerOptions = {
  onPick: (photo: PickedPhoto) => void
  /** Arquivo ilegível (ex.: HEIC não suportado). Mensagem em português. */
  onError?: (message: string) => void
}

/**
 * Escolha de foto: câmera direta (`capture`) ou galeria, seguida do recorte
 * quadrado. Renderize `portal` uma vez no componente que usa o hook.
 */
export function usePhotoPicker({ onPick, onError }: UsePhotoPickerOptions) {
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)
  const lastSource = useRef<Source>('camera')
  const [src, setSrc] = useState<string | null>(null)
  const [preparing, setPreparing] = useState(false)
  const attempt = useRef(0)

  const release = useCallback((url: string | null) => {
    if (url) URL.revokeObjectURL(url)
  }, [])

  // Libera o object URL da foto de trabalho ao trocar/fechar/desmontar.
  useEffect(() => () => release(src), [src, release])
  useEffect(
    () => () => {
      attempt.current += 1
    },
    [],
  )

  const openCamera = useCallback(() => {
    lastSource.current = 'camera'
    cameraRef.current?.click()
  }, [])

  const openGallery = useCallback(() => {
    lastSource.current = 'gallery'
    galleryRef.current?.click()
  }, [])

  async function handleFile(file: File | undefined) {
    if (!file) return
    const current = ++attempt.current
    setPreparing(true)
    try {
      const blob = await normalizePhoto(file)
      if (current === attempt.current) setSrc(URL.createObjectURL(blob))
    } catch (error) {
      if (current !== attempt.current) return
      onError?.(
        error instanceof PhotoFileError
          ? error.message
          : 'Não foi possível abrir esta imagem. Tente outra foto.',
      )
    } finally {
      if (current === attempt.current) setPreparing(false)
    }
  }

  function changePhoto() {
    if (lastSource.current === 'camera') openCamera()
    else openGallery()
  }

  function confirm(blob: Blob) {
    onPick({ blob, previewUrl: URL.createObjectURL(blob) })
    setSrc(null)
  }

  function renderInput(
    ref: React.RefObject<HTMLInputElement | null>,
    capture: boolean,
  ) {
    return (
      <input
        ref={ref}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic"
        capture={capture ? 'environment' : undefined}
        className="hidden"
        tabIndex={-1}
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          void handleFile(file)
        }}
      />
    )
  }

  const portal: ReactNode = (
    <>
      {renderInput(cameraRef, true)}
      {renderInput(galleryRef, false)}
      {createPortal(
        // no body: dentro de um drawer modal o recorte ficaria aria-hidden
        <AnimatePresence>
          {src && (
            <PhotoCropper
              key="cropper"
              src={src}
              onCancel={() => setSrc(null)}
              onChangePhoto={changePhoto}
              onConfirm={confirm}
            />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )

  return { openCamera, openGallery, preparing, portal }
}
