import { Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'
import type { UseFormReturn } from 'react-hook-form'

import { BottomSheet } from '@/components/bottom-sheet'
import type { PhotoCapture } from '@/components/photo-field'
import { Button } from '@/components/ui/button'

import { NODE_FORM_ID, NodeForm } from './node-form'
import type { NodeFormVariant } from './node-form'
import type { NodeFormValues } from './node-form-schema'

type NodeFormSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  submitLabel: string
  pendingLabel: string
  form: UseFormReturn<NodeFormValues>
  capture: PhotoCapture
  variant: NodeFormVariant
  pending: boolean
  photoRequired?: boolean
  currentPhotoUrl?: string | null
  onUncheckContainer?: () => boolean
  onSubmit: (values: NodeFormValues) => void
  /** Sheets extras (ex.: confirmação do conteúdo ao desmarcar "Guarda coisas"). */
  children?: ReactNode
}

/** Bottom sheet com o formulário de item/lugar e os botões de salvar/cancelar. */
export function NodeFormSheet({
  open,
  onOpenChange,
  title,
  submitLabel,
  pendingLabel,
  pending,
  capture,
  children,
  ...formProps
}: NodeFormSheetProps) {
  const busy = capture.status === 'preparing' || capture.uploading

  return (
    <>
      <BottomSheet
        open={open}
        onOpenChange={(next) => {
          if (!next && pending) return
          onOpenChange(next)
        }}
        title={title}
        className="max-h-[calc(80dvh-9rem)]"
        footer={
          <>
            <Button
              type="submit"
              form={NODE_FORM_ID}
              size="lg"
              disabled={pending || busy}
            >
              {pending ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden />{' '}
                  {pendingLabel}
                </>
              ) : busy ? (
                'Enviando a foto…'
              ) : (
                submitLabel
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="lg"
              disabled={pending}
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
          </>
        }
      >
        <NodeForm capture={capture} {...formProps} />
      </BottomSheet>
      {children}
    </>
  )
}
