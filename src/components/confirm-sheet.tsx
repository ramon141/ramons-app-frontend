import { BottomSheet } from '@/components/bottom-sheet'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type ConfirmSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  /** Ação irreversível: botão de confirmar em vermelho. */
  destructive?: boolean
  loading?: boolean
  onConfirm: () => void
}

export function ConfirmSheet({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  destructive = false,
  loading = false,
  onConfirm,
}: ConfirmSheetProps) {
  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      footer={
        <>
          <Button
            size="lg"
            disabled={loading}
            onClick={onConfirm}
            className={cn(
              destructive &&
                'bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive/30',
            )}
          >
            {confirmLabel}
          </Button>
          <Button
            variant="outline"
            size="lg"
            disabled={loading}
            onClick={() => onOpenChange(false)}
          >
            {cancelLabel}
          </Button>
        </>
      }
    />
  )
}
