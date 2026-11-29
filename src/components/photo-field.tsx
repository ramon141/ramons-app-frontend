import { Camera, Images, Loader2, RefreshCw, RotateCcw } from 'lucide-react'
import { forwardRef, useEffect, useRef } from 'react'

import type { StoredPhotoDto } from '@/api/generated/model'
import { Button } from '@/components/ui/button'
import { usePhotoCapture } from '@/hooks/use-photo-capture'
import { cn } from '@/lib/utils'

export type PhotoFieldValue = StoredPhotoDto

type PhotoFieldProps = {
  value: PhotoFieldValue | null
  onChange: (value: PhotoFieldValue | null) => void
  onBlur?: () => void
  name?: string
  required?: boolean
  /** Erro de validação (ex.: `fieldState.error?.message`). */
  error?: string
  className?: string
  /**
   * Captura criada por quem usa o campo (ex.: a câmera abre antes de o
   * formulário existir). Quem passa renderiza o `portal` dela.
   */
  capture?: PhotoCapture
  /** Foto atual (edição): aparece até uma nova ser escolhida. */
  currentUrl?: string | null
}

export type PhotoCapture = ReturnType<typeof usePhotoCapture>

const STATUS_LABEL = {
  preparing: 'Preparando…',
  uploading: 'Comprimindo e enviando…',
} as const

/**
 * Campo de foto controlado, compatível com react-hook-form:
 * `<Controller render={({ field, fieldState }) => <PhotoField {...field}
 * error={fieldState.error?.message} required />} />`.
 */
export const PhotoField = forwardRef<HTMLDivElement, PhotoFieldProps>(
  function PhotoField(
    {
      value,
      onChange,
      onBlur,
      name,
      required,
      error,
      className,
      capture: external,
      currentUrl,
    },
    ref,
  ) {
    const own = usePhotoCapture({ onChange })
    const capture = external ?? own
    const lastValue = useRef(value)
    const { status, previewUrl, reset } = capture
    const busy = status === 'preparing' || status === 'uploading'
    const busyRef = useRef(busy)

    useEffect(() => {
      busyRef.current = busy
    })

    // Limpeza vinda de fora (ex.: form.reset() no cadastro em sequência).
    // Ignorada durante uma captura: o próprio hook zera o valor ao trocar a foto.
    useEffect(() => {
      if (lastValue.current && !value && !busyRef.current) reset()
      lastValue.current = value
    }, [value, reset])

    const shown = previewUrl ?? value?.photoUrl ?? currentUrl ?? null
    const message = capture.error ?? error

    return (
      <div
        ref={ref}
        data-name={name}
        onBlur={onBlur}
        className={cn('space-y-3', className)}
      >
        <div
          className={cn(
            'relative aspect-square w-full max-w-72 overflow-hidden rounded-2xl border bg-muted',
            message && 'border-destructive',
          )}
        >
          {shown ? (
            <img
              src={shown}
              alt="Foto selecionada"
              className="size-full object-cover"
            />
          ) : (
            <button
              type="button"
              onClick={capture.pickFromCamera}
              aria-required={required}
              className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground"
            >
              <Camera className="size-8" aria-hidden />
              <span className="text-sm font-medium">
                Tirar foto{required ? ' *' : ''}
              </span>
            </button>
          )}

          {busy && (
            <div
              role="status"
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/70 backdrop-blur-xs"
            >
              <Loader2 className="size-7 animate-spin" aria-hidden />
              <span className="text-sm font-medium">
                {STATUS_LABEL[status as keyof typeof STATUS_LABEL]}
              </span>
              <span className="h-1 w-1/2 overflow-hidden rounded-full bg-border">
                <span className="block h-full w-1/3 animate-pulse rounded-full bg-primary" />
              </span>
            </div>
          )}
        </div>

        {message && (
          <p role="alert" className="text-sm text-destructive">
            {message}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          {capture.canRetry && !busy && (
            <Button type="button" onClick={capture.retry}>
              <RefreshCw aria-hidden /> Tentar de novo
            </Button>
          )}
          {shown && (
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={capture.pickFromCamera}
            >
              <RotateCcw aria-hidden /> Refazer
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={capture.pickFromGallery}
          >
            <Images aria-hidden /> Galeria
          </Button>
        </div>
        {!external && capture.portal}
      </div>
    )
  },
)
