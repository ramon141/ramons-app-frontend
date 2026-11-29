import { useState } from 'react'

import { PhotoField, type PhotoFieldValue } from '@/components/photo-field'

import { Section } from './section'

/** Vitrine do PhotoField (cadastro em sequência: limpar e refazer). */
export function PhotoDemo() {
  const [value, setValue] = useState<PhotoFieldValue | null>(null)

  return (
    <Section title="PhotoField (recorte + compressão + upload)">
      <PhotoField value={value} onChange={setValue} required />
      {value && (
        <p className="mt-3 text-xs break-all text-muted-foreground">
          {value.photoKey} · {value.thumbKey}
        </p>
      )}
    </Section>
  )
}
