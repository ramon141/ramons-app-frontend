import { Minus, Plus, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

import { Button } from '@/components/ui/button'
import { useZoomPan } from '@/hooks/use-zoom-pan'
import { fade, transition, useMotion } from '@/lib/motion'

type PhotoViewerProps = {
  src: string
  alt: string
  onClose: () => void
}

/**
 * Visualizador em tela cheia: pinça, arrastar, toque duplo, roda do mouse e
 * botões +/−. Fecha com o X, com Esc ou tocando no fundo sem zoom.
 * Renderiza no `body` para não ser afetado pelas transformações da tela.
 */
export function PhotoViewer({ src, alt, onClose }: PhotoViewerProps) {
  const motionConfig = useMotion()
  const stage = useRef<HTMLDivElement>(null)
  const zoom = useZoomPan(stage, motionConfig.reduced)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Foto ampliada: ${alt}`}
      variants={motionConfig.variants(fade)}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="fixed inset-0 z-80 flex flex-col bg-scrim/95 text-scrim-foreground"
    >
      <div className="flex justify-end px-page pt-safe-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Fechar"
          onClick={onClose}
          className="text-scrim-foreground hover:bg-scrim-foreground/10 hover:text-scrim-foreground"
        >
          <X />
        </Button>
      </div>

      <div
        ref={stage}
        {...zoom.handlers}
        className="relative flex min-h-0 flex-1 touch-none items-center justify-center overflow-hidden select-none"
      >
        <motion.img
          src={src}
          alt={alt}
          draggable={false}
          initial={motionConfig.reduced ? false : { scale: 0.94 }}
          animate={{
            scale: 1,
            transition: motionConfig.transition(transition.base),
          }}
          style={{ scale: zoom.scale, x: zoom.x, y: zoom.y }}
          className="max-h-full max-w-full object-contain"
        />
      </div>

      <div className="flex justify-center gap-3 px-page pt-3 pb-safe-4">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Diminuir zoom"
          onClick={zoom.zoomOut}
          className="bg-scrim-foreground/10 text-scrim-foreground hover:bg-scrim-foreground/20 hover:text-scrim-foreground"
        >
          <Minus />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Aumentar zoom"
          onClick={zoom.zoomIn}
          className="bg-scrim-foreground/10 text-scrim-foreground hover:bg-scrim-foreground/20 hover:text-scrim-foreground"
        >
          <Plus />
        </Button>
      </div>
    </motion.div>,
    document.body,
  )
}
