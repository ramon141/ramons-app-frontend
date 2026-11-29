import { useState } from 'react'
import type { ReactNode } from 'react'
import { toast } from 'sonner'

import { DeleteSheet } from './delete-sheet'
import type { DeleteNode } from './delete-node'

/**
 * Fluxo de excluir: `open(nós)` abre a confirmação e `sheet` deve ser
 * renderizado uma vez. `onDeleted` roda logo após a exclusão (ex.: voltar
 * para o pai quando o nó aberto some).
 */
export function useDeleteFlow(onDeleted?: (ids: number[]) => void): {
  open: (nodes: DeleteNode[]) => void
  sheet: ReactNode
} {
  const [nodes, setNodes] = useState<DeleteNode[]>([])
  const [isOpen, setIsOpen] = useState(false)
  // nova chave a cada abertura: prévias e contagens recomeçam
  const [session, setSession] = useState(0)

  return {
    open: (next) => {
      toast.dismiss()
      setNodes(next)
      setSession((value) => value + 1)
      setIsOpen(true)
    },
    sheet: nodes.length > 0 && (
      <DeleteSheet
        key={session}
        nodes={nodes}
        open={isOpen}
        onOpenChange={setIsOpen}
        onDeleted={onDeleted}
      />
    ),
  }
}
