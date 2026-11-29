import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useForm } from 'react-hook-form'

import { useCreateItem } from '@/api/generated/nodes/nodes'
import { invalidateAfterTreeChange } from '@/api/query-keys'
import { usePhotoCapture } from '@/hooks/use-photo-capture'
import { getErrorMessageFromRequest } from '@/lib/request-error'
import { toastPromise } from '@/lib/toast-promise'

import { NodeFormSheet } from './node-form-sheet'
import {
  newItemFormSchema,
  nodeFormDefaultValues,
  toCreateItemRequest,
} from './node-form-schema'
import type { NodeFormValues } from './node-form-schema'

/**
 * Fluxo "Novo item" dentro de `parentId`: abre a câmera direto, recorta e só
 * então mostra o formulário num bottom sheet. Devolve `open` (chame num toque)
 * e `node` (renderize uma vez na tela).
 */
export function useNewItem(parentId: number): {
  open: () => void
  node: ReactNode
} {
  const [sheetOpen, setSheetOpen] = useState(false)
  const form = useForm<NodeFormValues>({
    resolver: zodResolver(newItemFormSchema),
    defaultValues: nodeFormDefaultValues,
  })
  const capture = usePhotoCapture({
    onChange: (photo) =>
      form.setValue('photo', photo, {
        shouldValidate: form.formState.isSubmitted,
      }),
    onPick: () => setSheetOpen(true),
  })
  const { mutateAsync, isPending } = useCreateItem()

  function open() {
    form.reset(nodeFormDefaultValues)
    capture.reset()
    capture.pickFromCamera() // precisa estar no mesmo toque que abriu o "+"
  }

  function submit(values: NodeFormValues) {
    const body = toCreateItemRequest(values, parentId)
    if (!body) return
    toastPromise(
      mutateAsync({ data: body }).then(async (response) => {
        await invalidateAfterTreeChange()
        return response
      }),
      {
        loading: 'Salvando item…',
        success: () => {
          setSheetOpen(false)
          return `“${body.name}” foi guardado.`
        },
        error: getErrorMessageFromRequest,
      },
    )
  }

  const node = (
    <>
      {capture.portal}
      <NodeFormSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        title="Novo item"
        submitLabel="Salvar item"
        pendingLabel="Salvando…"
        form={form}
        capture={capture}
        variant="item"
        pending={isPending}
        photoRequired
        onSubmit={submit}
      />
    </>
  )

  return { open, node }
}
