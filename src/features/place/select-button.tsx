import { CheckSquare } from 'lucide-react'

import { Button } from '@/components/ui/button'

import type { NodeSelectionState } from './use-node-selection'

/** "Selecionar" no cabeçalho: liga o modo de seleção da grade. */
export function SelectButton({
  selection,
  hidden,
}: {
  selection: NodeSelectionState
  /** Nada para selecionar (pasta vazia) ou modo já ligado. */
  hidden?: boolean
}) {
  if (hidden || selection.active) return null
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Selecionar"
      onClick={selection.begin}
    >
      <CheckSquare aria-hidden />
    </Button>
  )
}
