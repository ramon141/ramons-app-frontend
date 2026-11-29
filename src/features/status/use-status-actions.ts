import {
  useLendNodes,
  useMarkBack,
  useMarkOutOfPlace,
  useReturnNodes,
} from '@/api/generated/status/status'
import type { LendNodesRequestType } from '@/api/generated/model'
import { runWithUndo } from '@/lib/run-with-undo'

export type StatusTarget = { id: number; name: string }

type LendInput = { type: LendNodesRequestType; note: string; since?: string }

/** Mutações de status com "Desfazer" (toast de ~5 s). Cada uma resolve `true` se deu certo. */
export function useStatusActions() {
  const markOut = useMarkOutOfPlace()
  const markBack = useMarkBack()
  const returnNodes = useReturnNodes()
  const lendNodes = useLendNodes()

  return {
    markOut: (node: StatusTarget) =>
      runWithUndo(
        markOut.mutateAsync({ data: { nodeIds: [node.id] } }),
        `“${node.name}” saiu do lugar.`,
      ),
    markBack: (node: StatusTarget) =>
      runWithUndo(
        markBack.mutateAsync({ data: { nodeIds: [node.id] } }),
        `“${node.name}” foi guardado.`,
      ),
    returnBack: (node: StatusTarget) =>
      runWithUndo(
        returnNodes.mutateAsync({ data: { nodeIds: [node.id] } }),
        `“${node.name}” voltou.`,
      ),
    lend: (node: StatusTarget, input: LendInput) =>
      runWithUndo(
        lendNodes.mutateAsync({ data: { nodeIds: [node.id], ...input } }),
        input.type === 'emprestado'
          ? `“${node.name}” emprestado: ${input.note}.`
          : `“${node.name}” fora de casa: ${input.note}.`,
      ),
    lending: lendNodes.isPending,
  }
}
