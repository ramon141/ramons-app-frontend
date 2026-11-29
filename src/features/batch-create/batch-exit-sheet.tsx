import { BottomSheet } from '@/components/bottom-sheet'
import { Button } from '@/components/ui/button'

type BatchExitSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Há nome digitado: sem ele não dá para salvar o item atual. */
  canSave: boolean
  onSaveAndExit: () => void
  onExitWithoutSaving: () => void
}

/** Pergunta o que fazer com o item em edição ao tentar concluir. */
export function BatchExitSheet({
  open,
  onOpenChange,
  canSave,
  onSaveAndExit,
  onExitWithoutSaving,
}: BatchExitSheetProps) {
  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      elevated
      title="Item ainda não salvo"
      description={
        canSave
          ? 'O item atual não foi salvo. Deseja salvar antes de sair?'
          : 'O item atual não foi salvo. Dê um nome a ele para poder salvar.'
      }
      footer={
        <>
          <Button size="lg" disabled={!canSave} onClick={onSaveAndExit}>
            Salvar e sair
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="text-destructive"
            onClick={onExitWithoutSaving}
          >
            Sair sem salvar
          </Button>
          <Button size="lg" variant="ghost" onClick={() => onOpenChange(false)}>
            Continuar editando
          </Button>
        </>
      }
    />
  )
}
