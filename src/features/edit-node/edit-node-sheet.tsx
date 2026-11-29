import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'

import { ApiError } from '@/api/client'
import { useUpdateNode } from '@/api/generated/nodes/nodes'
import type { NodeDetailDto } from '@/api/generated/model'
import { invalidateAfterTreeChange, invalidateNode } from '@/api/query-keys'
import { NodeFormSheet } from '@/features/node-form/node-form-sheet'
import {
  optionalPhotoFormSchema,
  nodeFormDefaultValues,
} from '@/features/node-form/node-form-schema'
import type { NodeFormValues } from '@/features/node-form/node-form-schema'
import { usePhotoCapture } from '@/hooks/use-photo-capture'
import { getErrorMessageFromRequest } from '@/lib/request-error'
import { toastPromise } from '@/lib/toast-promise'

import { ContainerOffSheet } from './container-off-sheet'
import { nodeToFormValues, toUpdateNodeRequest } from './edit-node-values'

type EditNodeSheetProps = {
  node: NodeDetailDto
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Edição de item, lugar ou raiz (só nome) via `PATCH /nodes/{id}`. */
export function EditNodeSheet({
  node,
  open,
  onOpenChange,
}: EditNodeSheetProps) {
  const [askContent, setAskContent] = useState(false)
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
  const { mutateAsync, isPending } = useUpdateNode()
  const { reset: resetCapture } = capture
  const { reset: resetForm } = form

  // Cada abertura recomeça dos dados atuais do nó.
  useEffect(() => {
    if (!open) return
    resetCapture()
    resetForm(nodeToFormValues(node))
    // só ao abrir: refetches em segundo plano não podem apagar o que foi digitado
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const isItem = node.kind === 'item'
  const hasContent = node.isContainer && node.childrenCount > 0

  function submit(values: NodeFormValues) {
    const body = toUpdateNodeRequest(values, node)
    if (Object.keys(body).length === 0) {
      onOpenChange(false)
      return
    }
    toastPromise(
      mutateAsync({ id: node.id, data: body }).then(async (response) => {
        await Promise.all([
          invalidateAfterTreeChange(),
          invalidateNode(node.id),
        ])
        return response
      }),
      {
        loading: 'Salvando…',
        success: () => {
          onOpenChange(false)
          return 'Alterações salvas.'
        },
        error: (error) => {
          if (
            error instanceof ApiError &&
            error.code === 'CONTAINER_NOT_EMPTY'
          ) {
            setAskContent(true) // o conteúdo mudou desde que a tela abriu
          }
          return getErrorMessageFromRequest(error)
        },
      },
    )
  }

  return (
    <>
      {capture.portal}
      <NodeFormSheet
        open={open}
        onOpenChange={onOpenChange}
        title={
          node.isRoot ? 'Renomear' : isItem ? 'Editar item' : 'Editar lugar'
        }
        submitLabel="Salvar"
        pendingLabel="Salvando…"
        form={form}
        capture={capture}
        variant={node.isRoot ? 'root' : isItem ? 'item' : 'place'}
        pending={isPending}
        photoRequired={false}
        currentPhotoUrl={node.photoUrl}
        onUncheckContainer={() => {
          if (!hasContent) return false
          setAskContent(true)
          return true
        }}
        onSubmit={submit}
      >
        <ContainerOffSheet
          open={askContent}
          onOpenChange={setAskContent}
          itemId={node.id}
          itemName={node.name}
          onDone={() => form.setValue('isContainer', false)}
        />
      </NodeFormSheet>
    </>
  )
}
