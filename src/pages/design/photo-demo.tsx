import { useState } from 'react'

import { PhotoPicker } from '@/components/photo-picker'
import type { PickedPhoto } from '@/hooks/use-photo-picker'

import { Section } from './section'

/** Vitrine do PhotoPicker: mostra a prévia do recorte. */
export function PhotoDemo() {
  const [preview, setPreview] = useState<PickedPhoto | null>(null)

  function pick(photo: PickedPhoto) {
    if (preview) URL.revokeObjectURL(preview.previewUrl)
    setPreview(photo)
  }

  return (
    <Section title="PhotoPicker e recorte">
      <PhotoPicker onPick={pick} />
      {preview && (
        <div className="mt-3 space-y-1">
          <img
            src={preview.previewUrl}
            alt="Prévia do recorte"
            className="size-40 rounded-xl border object-cover"
          />
          <p className="text-xs text-muted-foreground">
            {preview.blob.type} · {Math.round(preview.blob.size / 1024)} KB
          </p>
        </div>
      )}
    </Section>
  )
}
