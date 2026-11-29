import { useState } from 'react'
import type { ReactNode } from 'react'
import { toast } from 'sonner'

import type { NodeDtoStatus } from '@/api/generated/model'

import { LendSheet } from './lend-sheet'
import type { StatusHandlers } from './status-handlers'
import { useStatusActions } from './use-status-actions'

type FlowTarget = { id: number; name: string; status: NodeDtoStatus }

/**
 * Ações de status de uma tela de detalhe: `handlersFor(nó)` devolve os
 * callbacks dos botões/menus e `lendSheet` (renderize uma vez) o bottom sheet
 * de emprestado / fora de casa.
 */
export function useStatusFlow(): {
  handlersFor: (node: FlowTarget) => StatusHandlers
  lendSheet: ReactNode
} {
  const actions = useStatusActions()
  const [target, setTarget] = useState<FlowTarget | null>(null)
  const [lendOpen, setLendOpen] = useState(false)

  return {
    handlersFor: (node) => ({
      onMarkOut: () => void actions.markOut(node),
      onMarkBack: () => void actions.markBack(node),
      onReturn: () => void actions.returnBack(node),
      onLend: () => {
        toast.dismiss() // o aviso de desfazer não cobre o sheet
        setTarget(node)
        setLendOpen(true)
      },
    }),
    lendSheet: target && (
      <LendSheet node={target} open={lendOpen} onOpenChange={setLendOpen} />
    ),
  }
}
