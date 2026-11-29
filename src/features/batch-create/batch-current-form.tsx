import { zodResolver } from '@hookform/resolvers/zod'
import { Camera, Images } from 'lucide-react'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { nodeNameSchema } from '@/features/node-form/node-form-schema'
import type { PickedPhoto } from '@/hooks/use-photo-picker'

const schema = z.object({ name: nodeNameSchema })
type Values = z.infer<typeof schema>

type BatchCurrentFormProps = {
  photo: PickedPhoto
  onSave: (name: string) => void
  onSaveAndFinish: (name: string) => void
  onRedo: () => void
  onGallery: () => void
  /** Avisa o nome digitado (a tela usa ao concluir com item em edição). */
  onNameChange: (name: string) => void
}

/** Foto recém-recortada + nome. Enter salva e abre a câmera de novo. */
export function BatchCurrentForm({
  photo,
  onSave,
  onSaveAndFinish,
  onRedo,
  onGallery,
  onNameChange,
}: BatchCurrentFormProps) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '' },
  })
  const { errors } = form.formState
  const name = useWatch({ control: form.control, name: 'name' })

  useEffect(() => onNameChange(name), [name, onNameChange])

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((values) => onSave(values.name))}
      className="flex gap-3"
    >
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
        <div className="flex gap-1">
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
            onClick={form.handleSubmit((values) =>
              onSaveAndFinish(values.name),
            )}
          >
            Salvar e concluir
          </Button>
        </div>
      </div>
    </form>
  )
}
