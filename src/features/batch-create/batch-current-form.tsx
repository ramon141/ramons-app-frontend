import { zodResolver } from '@hookform/resolvers/zod'
import { Camera, Images } from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'

import { TagSelector } from '@/components/tag-selector'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { nodeNameSchema } from '@/features/node-form/node-form-schema'
import type { PickedPhoto } from '@/hooks/use-photo-picker'
import { EMPTY_TAG_SELECTION } from '@/lib/tags'
import type { TagSelection } from '@/lib/tags'

import type { BatchDraft } from './batch-entry'

const schema = z.object({
  name: nodeNameSchema,
  tags: z.custom<TagSelection>(),
})
type Values = z.infer<typeof schema>

type BatchCurrentFormProps = {
  photo: PickedPhoto
  onSave: (draft: BatchDraft) => void
  onSaveAndFinish: (draft: BatchDraft) => void
  onRedo: () => void
  onGallery: () => void
  /** Avisa o que foi preenchido (a tela usa ao concluir com item em edição). */
  onDraftChange: (draft: BatchDraft) => void
}

/** Foto recém-recortada + nome. Enter salva e abre a câmera de novo. */
export function BatchCurrentForm({
  photo,
  onSave,
  onSaveAndFinish,
  onRedo,
  onGallery,
  onDraftChange,
}: BatchCurrentFormProps) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', tags: EMPTY_TAG_SELECTION },
  })
  const { errors } = form.formState
  const name = useWatch({ control: form.control, name: 'name' })

  const tags = useWatch({ control: form.control, name: 'tags' })

  useEffect(() => onDraftChange({ name, tags }), [name, tags, onDraftChange])

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((values) => onSave(values))}
      className="space-y-3"
    >
      <div className="flex gap-3">
        <img
          src={photo.previewUrl}
          alt="Foto do próximo item"
          className="size-28 shrink-0 rounded-2xl bg-muted object-cover"
        />
        <div className="min-w-0 flex-1 space-y-2">
          <Input
            {...form.register('name')}
            autoFocus
            autoComplete="off"
            enterKeyHint="next"
            placeholder="Nome do item"
            aria-label="Nome do item"
            aria-invalid={!!errors.name}
            maxLength={200}
          />
          {errors.name && (
            <p role="alert" className="text-sm text-destructive">
              {errors.name.message}
            </p>
          )}
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={!name.trim()}
          >
            Salvar e próximo
          </Button>
          <div className="flex flex-wrap gap-x-1">
            <Button type="button" variant="ghost" onClick={onRedo}>
              <Camera aria-hidden /> Refazer
            </Button>
            <Button type="button" variant="ghost" onClick={onGallery}>
              <Images aria-hidden /> Galeria
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={!name.trim()}
              onClick={form.handleSubmit((values) => onSaveAndFinish(values))}
            >
              Salvar e concluir
            </Button>
          </div>
        </div>
      </div>

      <Controller
        control={form.control}
        name="tags"
        render={({ field }) => (
          <TagSelector value={field.value} onChange={field.onChange} />
        )}
      />
    </form>
  )
}
