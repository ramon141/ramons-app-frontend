import { Camera, ExternalLink, Loader2 } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router'

import type { PendingPlaceDto } from '@/api/generated/model'
import { Breadcrumb } from '@/components/breadcrumb'
import { Thumb } from '@/components/photo'
import { Button } from '@/components/ui/button'
import { slideUp, useMotion } from '@/lib/motion'
import { prefetchNode } from '@/lib/prefetch-node'

type PendingRowProps = {
  place: PendingPlaceDto
  /** Só os lugares sem foto têm "Adicionar foto". */
  onAddPhoto?: (place: PendingPlaceDto) => void
  busy: boolean
}

/** Lugar com pendência: miniatura, nome, caminho e ações rápidas. */
export function PendingRow({ place, onAddPhoto, busy }: PendingRowProps) {
  const { variants } = useMotion()

  return (
    <motion.li
      variants={variants(slideUp)}
      exit={{
        opacity: 0,
        scale: 0.94,
        height: 0,
        paddingBottom: 0,
        overflow: 'hidden',
        transition: { duration: 0.28 },
      }}
      className="pb-3"
    >
      <div className="space-y-2 rounded-xl border bg-card p-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-16 shrink-0">
            <Thumb src={place.thumbUrl} alt="" kind="lugar" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 text-sm leading-snug font-semibold">
              {place.name}
            </h3>
            {place.path.length > 0 && (
              <Breadcrumb items={place.path} linkLast />
            )}
          </div>
        </div>
        <div className="flex gap-2">
          {onAddPhoto && (
            <Button
              type="button"
              className="flex-1"
              disabled={busy}
              onClick={() => onAddPhoto(place)}
            >
              {busy ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : (
                <Camera aria-hidden />
              )}
              {busy ? 'Enviando…' : 'Adicionar foto'}
            </Button>
          )}
          <Button
            asChild
            variant="outline"
            className={onAddPhoto ? undefined : 'flex-1'}
          >
            <Link
              to={`/lugar/${place.id}`}
              onPointerEnter={() =>
                prefetchNode({ id: place.id, kind: 'lugar' })
              }
              onPointerDown={() =>
                prefetchNode({ id: place.id, kind: 'lugar' })
              }
            >
              <ExternalLink aria-hidden />
              Abrir
            </Link>
          </Button>
        </div>
      </div>
    </motion.li>
  )
}
