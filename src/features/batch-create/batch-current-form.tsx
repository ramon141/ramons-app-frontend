import { zodResolver } from '@hookform/resolvers/zod'
import { Camera, Images } from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'

import { TagSelector } from '@/components/tag-selector'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { nodeNameSchema } from '@/features/node-form/node-form-schema'
import type { NodeRefDto } from '@/api/generated/model'
import type { PickedPhoto } from '@/hooks/use-photo-picker'
import type { TagSelection } from '@/lib/tags'

import { EMPTY_DRAFT } from './batch-entry'
import type { BatchDraft, CreatedContainer, ParentChoice } from './batch-entry'
import { BatchParentTree } from './batch-parent-tree'

const schema = z.object({
  name: nodeNameSchema,
  parentNodeId: z.number().nullable(),
  parentName: z.string().nullable(),
  isContainer: z.boolean(),
  tags: z.custom<TagSelection>(),
})
type Values = z.infer<typeof schema>

type BatchCurrentFormProps = {
  photo: PickedPhoto
  /** Onde o cadastro foi aberto, com o caminho desde a Casa. */
  place: { id: number; name: string; path: NodeRefDto[] }
  /** Caixas cadastradas nesta sessão. */
  created: CreatedContainer[]
  /** Destino do item anterior: continua selecionado para o próximo. */
  lastParent: ParentChoice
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
  place,
  created,
  lastParent,
  onSave,
  onSaveAndFinish,
  onRedo,
  onGallery,
  onDraftChange,
}: BatchCurrentFormProps) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      ...EMPTY_DRAFT,
      parentNodeId: lastParent.nodeId,
      parentName: lastParent.name,
    },
  })
  const { errors } = form.formState
  const name = useWatch({ control: form.control, name: 'name' })

  const parentNodeId = useWatch({
    control: form.control,
    name: 'parentNodeId',
  })
  const parentName = useWatch({ control: form.control, name: 'parentName' })
  const isContainer = useWatch({ control: form.control, name: 'isContainer' })
  const tags = useWatch({ control: form.control, name: 'tags' })

  useEffect(
    () => onDraftChange({ name, parentNodeId, parentName, isContainer, tags }),
    [name, parentNodeId, parentName, isContainer, tags, onDraftChange],
  )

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

      <BatchParentTree
        place={place}
        created={created}
        value={{ nodeId: parentNodeId, name: parentName }}
        onChange={(choice) => {
          form.setValue('parentNodeId', choice.nodeId)
          form.setValue('parentName', choice.name)
        }}
      />

      <Controller
        control={form.control}
        name="isContainer"
        render={({ field }) => (
          <div className="flex items-start justify-between gap-3 rounded-xl bg-muted/50 p-3">
            <div className="space-y-1">
              <Label htmlFor="batch-is-container">Guarda coisas</Label>
              <p className="text-sm text-muted-foreground">
                Ligue se tem coisas dentro, como uma caixa ou mochila. Depois de
                salvo, você poderá cadastrar itens dentro dele.
              </p>
            </div>
            <Switch
              id="batch-is-container"
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          </div>
        )}
      />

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
