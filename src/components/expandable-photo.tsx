import { AnimatePresence } from 'motion/react'
import { useState } from 'react'

import { Photo } from '@/components/photo'
import { PhotoViewer } from '@/components/photo-viewer'

type ExpandablePhotoProps = {
  src?: string | null
  /** Miniatura em cache, usada como base enquanto a foto grande carrega. */
  thumbSrc?: string | null
  alt: string
  kind: 'lugar' | 'item'
  nodeId: number
  className?: string
}

/** Foto grande do detalhe: tocar abre o visualizador em tela cheia com zoom. */
export function ExpandablePhoto({
  src,
  thumbSrc,
  alt,
  kind,
  nodeId,
  className,
}: ExpandablePhotoProps) {
  const [open, setOpen] = useState(false)

  const photo = (
    <Photo
      src={src}
      placeholderSrc={thumbSrc}
      alt={alt}
      kind={kind}
      nodeId={nodeId}
      className={className}
    />
  )
  if (!src) return photo

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        aria-label={`Ampliar foto de ${alt}`}
        onClick={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            setOpen(true)
          }
        }}
        className="block w-full cursor-zoom-in rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {photo}
      </div>
      <AnimatePresence>
        {open && (
          <PhotoViewer src={src} alt={alt} onClose={() => setOpen(false)} />
        )}
      </AnimatePresence>
    </>
  )
}
