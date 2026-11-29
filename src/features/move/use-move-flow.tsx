import { useState } from 'react'
import type { ReactNode } from 'react'
import { toast } from 'sonner'

import { MoveSheet } from './move-sheet'
import type { MoveNode } from './move-node'

/**
 * Fluxo de mover: `open(nós)` abre o bottom sheet (sempre do início: a
 * pasta e a busca recomeçam) e `sheet` deve ser renderizado uma vez.
 */
export function useMoveFlow(onMoved?: () => void): {
  open: (nodes: MoveNode[]) => void
  sheet: ReactNode
} {
  const [nodes, setNodes] = useState<MoveNode[]>([])
  const [isOpen, setIsOpen] = useState(false)
  // nova chave a cada abertura: pasta e busca recomeçam
  const [session, setSession] = useState(0)

  return {
    open: (next) => {
      toast.dismiss() // o aviso de desfazer não cobre o sheet
      setNodes(next)
      setSession((value) => value + 1)
      setIsOpen(true)
    },
    sheet: nodes.length > 0 && (
      <MoveSheet
        key={session}
        nodes={nodes}
        open={isOpen}
        onOpenChange={setIsOpen}
        onMoved={onMoved}
      />
    ),
  }
}
