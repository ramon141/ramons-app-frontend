import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useForm } from 'react-hook-form'

import { useCreatePlace } from '@/api/generated/nodes/nodes'
import { invalidateAfterTreeChange } from '@/api/query-keys'
import { usePhotoCapture } from '@/hooks/use-photo-capture'
import { getErrorMessageFromRequest } from '@/lib/request-error'
import { toastPromise } from '@/lib/toast-promise'

import { NodeFormSheet } from './node-form-sheet'
import {
  nodeFormDefaultValues,
  optionalPhotoFormSchema,
  toCreatePlaceRequest,
} from './node-form-schema'
import type { NodeFormValues } from './node-form-schema'

/**
 * Fluxo "Novo lugar" dentro de `parentId` (lugar ou item que guarda coisas):
 * o formulário abre direto; a foto é opcional.
 */
export function useNewPlace(parentId: number): {
  open: () => void
  node: ReactNode
} {
  const [sheetOpen, setSheetOpen] = useState(false)
  const form = useForm<NodeFormValues>({
    resolver: zodResolver(optionalPhotoFormSchema),
    defaultValues: nodeFormDefaultValues,
  })
  const capture = usePhotoCapture({
    onChange: (photo) =>
      form.setValue('photo', photo, {
        shouldValidate: form.formState.isSubmitted,
      }),
  })
  const { mutateAsync, isPending } = useCreatePlace()

  function open() {
    form.reset(nodeFormDefaultValues)
    capture.reset()
    setSheetOpen(true)
  }

  function submit(values: NodeFormValues) {
    const body = toCreatePlaceRequest(values, parentId)
    toastPromise(
      mutateAsync({ data: body }).then(async (response) => {
        await invalidateAfterTreeChange()
        return response
      }),
      {
        loading: 'Criando lugar…',
        success: () => {
          setSheetOpen(false)
          return `Lugar “${body.name}” criado.`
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
        title="Novo lugar"
        submitLabel="Criar lugar"
        pendingLabel="Criando…"
        form={form}
        capture={capture}
        variant="place"
        pending={isPending}
        onSubmit={submit}
      />
    </>
  )

  return { open, node }
}
