import { Home, Package } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'

import { invalidateAfterTreeChange } from '@/api/query-keys'
import { Skeleton } from '@/components/ui/skeleton'
import { transition, useMotion } from '@/lib/motion'
import { photoLayoutId } from '@/lib/photo-layout'
import { cn } from '@/lib/utils'

/** Evita laço de refetch quando a imagem está realmente quebrada. */
const MIN_REFETCH_INTERVAL_MS = 10_000
let lastRefetchAt = 0

/** URL assinada expirada: relê os dados para vir uma URL nova. */
function refetchSignedUrls() {
  const now = Date.now()
  if (now - lastRefetchAt < MIN_REFETCH_INTERVAL_MS) return
  lastRefetchAt = now
  void invalidateAfterTreeChange()
}

type PhotoProps = {
  src?: string | null
  alt: string
  kind?: 'lugar' | 'item'
  /** Liga ao `layoutId` da foto do nó (miniatura ⇄ foto grande). */
  nodeId?: number
  /**
   * Miniatura já em cache, mostrada por baixo enquanto `src` (maior) carrega:
   * a foto "expande" sem passar por um quadro vazio.
   */
  placeholderSrc?: string | null
  /** Substitui o refetch padrão quando a imagem falha. */
  onLoadError?: () => void
  loading?: 'lazy' | 'eager'
  className?: string
}

/** Imagem quadrada: skeleton com brilho, fade ao carregar e placeholder. */
export function Photo({
  src,
  alt,
  kind = 'item',
  nodeId,
  placeholderSrc,
  onLoadError,
  loading = 'eager',
  className,
}: PhotoProps) {
  const motionConfig = useMotion()
  // Estado ligado à URL: ao chegar uma URL nova, tudo recomeça sozinho
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  const failed = !src || failedSrc === src
  const loaded = !!src && loadedSrc === src
  const Icon = kind === 'lugar' ? Home : Package

  return (
    <motion.div
      layoutId={nodeId === undefined ? undefined : photoLayoutId(nodeId)}
      transition={motionConfig.transition(transition.soft)}
      className={cn(
        'relative aspect-square w-full overflow-hidden rounded-lg bg-muted',
        className,
      )}
    >
      {failed ? (
        <div className="flex size-full items-center justify-center bg-gradient-soft text-primary/60">
          <Icon className="size-1/3" aria-hidden />
        </div>
      ) : (
        <>
          {!loaded &&
            (placeholderSrc ? (
              <img
                src={placeholderSrc}
                alt=""
                aria-hidden
                draggable={false}
                className="absolute inset-0 size-full object-cover"
              />
            ) : (
              <Skeleton className="absolute inset-0 animate-shimmer" />
            ))}
          <motion.img
            key={src}
            src={src}
            alt={alt}
            loading={loading}
            draggable={false}
            initial={false}
            animate={{ opacity: loaded ? 1 : 0 }}
            transition={motionConfig.transition(transition.base)}
            onLoad={() => setLoadedSrc(src)}
            onError={() => {
              setFailedSrc(src)
              if (onLoadError) onLoadError()
              else refetchSignedUrls()
            }}
            className="size-full object-cover"
          />
        </>
      )}
    </motion.div>
  )
}

/** Miniatura (300×300) para listas e cards: carrega sob demanda. */
export function Thumb(props: Omit<PhotoProps, 'loading'>) {
  return <Photo {...props} loading="lazy" />
}
