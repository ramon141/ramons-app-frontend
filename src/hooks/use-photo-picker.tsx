import { AnimatePresence } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

import { PhotoCropper } from '@/components/photo-cropper'

export type PickedPhoto = {
  blob: Blob
  /** Object URL de prévia; quem recebe deve chamar `URL.revokeObjectURL`. */
  previewUrl: string
}

type Source = 'camera' | 'gallery'

type UsePhotoPickerOptions = {
  onPick: (photo: PickedPhoto) => void
}

/**
 * Escolha de foto: câmera direta (`capture`) ou galeria, seguida do recorte
 * quadrado. Renderize `portal` uma vez no componente que usa o hook.
 */
export function usePhotoPicker({ onPick }: UsePhotoPickerOptions) {
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)
  const lastSource = useRef<Source>('camera')
  const [src, setSrc] = useState<string | null>(null)

  const release = useCallback((url: string | null) => {
    if (url) URL.revokeObjectURL(url)
  }, [])

  useEffect(() => () => release(src), [src, release])

  const openCamera = useCallback(() => {
    lastSource.current = 'camera'
    cameraRef.current?.click()
  }, [])

  const openGallery = useCallback(() => {
    lastSource.current = 'gallery'
    galleryRef.current?.click()
  }, [])

  function handleFile(file: File | undefined) {
    if (file) setSrc(URL.createObjectURL(file))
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
        accept="image/*"
        capture={capture ? 'environment' : undefined}
        className="hidden"
        tabIndex={-1}
        onChange={(event) => {
          handleFile(event.target.files?.[0])
          event.target.value = ''
        }}
      />
    )
  }

  const portal: ReactNode = (
    <>
      {renderInput(cameraRef, true)}
      {renderInput(galleryRef, false)}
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
      </AnimatePresence>
    </>
  )

  return { openCamera, openGallery, portal }
}
