import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useForm } from 'react-hook-form'

import { useCreateItem } from '@/api/generated/nodes/nodes'
import { invalidateAfterTreeChange } from '@/api/query-keys'
import { BottomSheet } from '@/components/bottom-sheet'
import { Button } from '@/components/ui/button'
import { usePhotoCapture } from '@/hooks/use-photo-capture'
import { getErrorMessageFromRequest } from '@/lib/request-error'
import { toastPromise } from '@/lib/toast-promise'

import { NewItemForm, NewItemSubmitButton } from './new-item-form'
import { newItemDefaultValues, newItemFormSchema } from './new-item-schema'
import type { NewItemFormValues } from './new-item-schema'
import { toCreateItemRequest } from './new-item-schema'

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
  const form = useForm<NewItemFormValues>({
    resolver: zodResolver(newItemFormSchema),
    defaultValues: newItemDefaultValues,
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
    form.reset(newItemDefaultValues)
    capture.reset()
    capture.pickFromCamera() // precisa estar no mesmo toque que abriu o "+"
  }

  function close() {
    setSheetOpen(false)
  }

  function submit(values: NewItemFormValues) {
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
          close()
          return `“${body.name}” foi guardado.`
        },
        error: getErrorMessageFromRequest,
      },
    )
  }

  const busy = capture.status === 'preparing' || capture.uploading

  const node = (
    <>
      {capture.portal}
      <BottomSheet
        open={sheetOpen}
        onOpenChange={(next) => {
          if (!next && isPending) return
          setSheetOpen(next)
        }}
        title="Novo item"
        className="max-h-[calc(80vh-9rem)]"
        footer={
          <>
            <NewItemSubmitButton pending={isPending} busy={busy} />
            <Button
              type="button"
              variant="ghost"
              disabled={isPending}
              onClick={close}
            >
              Cancelar
            </Button>
          </>
        }
      >
        <NewItemForm form={form} capture={capture} onSubmit={submit} />
      </BottomSheet>
    </>
  )

  return { open, node }
}
