import { useState } from 'react'

import { ApiError } from '@/api/client'
import type { TagDto } from '@/api/generated/model'
import { useUpdateTag } from '@/api/generated/tags/tags'
import { invalidateAfterTagChange } from '@/api/query-keys'
import { BottomSheet } from '@/components/bottom-sheet'
import { TagColorPicker } from '@/components/tag-color-picker'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { LabelColor } from '@/lib/label-colors'
import { getErrorMessageFromRequest } from '@/lib/request-error'
import { normalizeTagName } from '@/lib/tags'
import { toastPromise } from '@/lib/toast-promise'

const MAX_NAME = 50

type TagEditSheetProps = {
  tag: TagDto
  /** As demais etiquetas, para avisar de nome repetido antes de enviar. */
  others: TagDto[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Renomear e trocar a cor. Monte com `key` novo a cada abertura. */
export function TagEditSheet({
  tag,
  others,
  open,
  onOpenChange,
}: TagEditSheetProps) {
  const [name, setName] = useState(tag.name)
  const [color, setColor] = useState<LabelColor>(tag.color)
  const [serverError, setServerError] = useState<string | null>(null)
  const { mutateAsync, isPending } = useUpdateTag()

  const clean = name.trim()
  const taken = others.some(
    (other) => normalizeTagName(other.name) === normalizeTagName(clean),
  )
  const error = !clean
    ? 'Dê um nome à etiqueta.'
    : taken
      ? 'Já existe uma etiqueta com esse nome.'
      : serverError
  const changed = clean !== tag.name || color !== tag.color

  function save() {
    if (error || !changed) return
    toastPromise(
      mutateAsync({
        id: tag.id,
        data: {
          ...(clean !== tag.name && { name: clean }),
          ...(color !== tag.color && { color }),
        },
      }).then(async (response) => {
        await invalidateAfterTagChange()
        return response
      }),
      {
        loading: 'Salvando…',
        success: () => {
          onOpenChange(false)
          return 'Etiqueta atualizada.'
        },
        error: (failure) => {
          if (
            failure instanceof ApiError &&
            failure.code === 'TAG_NAME_TAKEN'
          ) {
            setServerError('Já existe uma etiqueta com esse nome.')
          }
          return getErrorMessageFromRequest(failure)
        },
      },
    )
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Editar etiqueta"
      footer={
        <>
          <Button
            size="lg"
            disabled={isPending || !!error || !changed}
            onClick={save}
          >
            Salvar
          </Button>
          <Button
            variant="outline"
            size="lg"
            disabled={isPending}
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          save()
        }}
      >
        <div className="space-y-2">
          <Label htmlFor="tag-name">Nome</Label>
          <Input
            id="tag-name"
            value={name}
            maxLength={MAX_NAME}
            aria-invalid={!!error && name !== tag.name}
            onChange={(event) => {
              setName(event.target.value)
              setServerError(null)
            }}
          />
          {error && name !== tag.name && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
        <div className="space-y-1">
          <Label>Cor</Label>
          <TagColorPicker value={color} onChange={setColor} />
        </div>
      </form>
    </BottomSheet>
  )
}
