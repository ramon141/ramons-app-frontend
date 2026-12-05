import { ImagePlus, Loader2, RotateCw, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import Cropper from 'react-easy-crop'

import { Button } from '@/components/ui/button'
import { cropImageToBlob, type CropArea } from '@/lib/crop-image'
import { slideUp, useMotion } from '@/lib/motion'

type PhotoCropperProps = {
  /** Object URL da foto escolhida. */
  src: string
  onCancel: () => void
  onChangePhoto: () => void
  onConfirm: (blob: Blob) => void
}

const MIN_ZOOM = 1
const MAX_ZOOM = 4

/** Editor de recorte quadrado (1:1) em tela cheia. */
export function PhotoCropper({
  src,
  onCancel,
  onChangePhoto,
  onConfirm,
}: PhotoCropperProps) {
  const motionConfig = useMotion()
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(MIN_ZOOM)
  const [rotation, setRotation] = useState(0)
  const [area, setArea] = useState<CropArea | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  function rotate() {
    setRotation((current) => (current + 90) % 360)
    setCrop({ x: 0, y: 0 })
  }

  async function confirm() {
    if (!area || busy) return
    setBusy(true)
    setFailed(false)
    try {
      onConfirm(await cropImageToBlob(src, area, rotation))
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Recortar foto"
      variants={motionConfig.variants(slideUp)}
      initial="hidden"
      animate="visible"
      exit="exit"
      data-keep-open
      className="pointer-events-auto fixed inset-0 z-70 flex flex-col bg-scrim text-scrim-foreground"
    >
      <header className="flex items-center justify-between px-page pt-safe-2">
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          className="h-tap text-scrim-foreground hover:bg-scrim-foreground/10 hover:text-scrim-foreground"
        >
          <X aria-hidden /> Cancelar
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={onChangePhoto}
          className="h-tap text-scrim-foreground hover:bg-scrim-foreground/10 hover:text-scrim-foreground"
        >
          <ImagePlus aria-hidden /> Trocar foto
        </Button>
      </header>

      <div className="relative min-h-0 flex-1">
        <Cropper
          image={src}
          crop={crop}
          zoom={zoom}
          rotation={rotation}
          minZoom={MIN_ZOOM}
          maxZoom={MAX_ZOOM}
          aspect={1}
          objectFit="contain"
          showGrid
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, pixels) => setArea(pixels)}
        />
      </div>

      <footer className="space-y-4 px-page pt-4 pb-safe-4">
        <div className="flex justify-center">
          <Button
            type="button"
            variant="ghost"
            onClick={rotate}
            disabled={busy}
            aria-label="Girar foto 90 graus"
            className="h-tap text-scrim-foreground hover:bg-scrim-foreground/10 hover:text-scrim-foreground"
          >
            <RotateCw aria-hidden /> Girar
          </Button>
        </div>
        <label className="flex h-tap items-center gap-3 text-sm">
          <span className="w-12 shrink-0 text-scrim-foreground/70">Zoom</span>
          <input
            type="range"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={0.01}
            value={zoom}
            onChange={(event) => setZoom(Number(event.target.value))}
            aria-label="Zoom"
            className="h-tap w-full accent-primary"
          />
        </label>
        {failed && (
          <p
            role="alert"
            className="text-center text-sm font-medium text-scrim-foreground"
          >
            Não foi possível recortar a foto. Tente de novo.
          </p>
        )}
        <Button
          type="button"
          size="lg"
          disabled={!area || busy}
          onClick={confirm}
          className="h-12 w-full bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {busy && <Loader2 className="animate-spin" aria-hidden />}
          Usar foto
        </Button>
      </footer>
    </motion.div>
  )
}
