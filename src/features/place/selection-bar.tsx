import { MapPinOff, MoveRight, Trash2, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { toast } from 'sonner'

import { useMarkOutOfPlace } from '@/api/generated/status/status'
import type { NodeDto } from '@/api/generated/model'
import { Button } from '@/components/ui/button'
import { useMoveFlow } from '@/features/move/use-move-flow'
import { runWithUndo } from '@/lib/run-with-undo'
import { slideUp, useMotion } from '@/lib/motion'

import type { NodeSelectionState } from './use-node-selection'
import { usePlaceChildren } from './use-place-data'

type SelectionBarProps = {
  /** Pasta cujos filhos estão sendo selecionados. */
  parentId: number
  selection: NodeSelectionState
  /** Excluir os selecionados (ligado no próximo passo). */
  onDelete?: (nodes: NodeDto[]) => void
}

/** Barra fixa do modo de seleção: contador e ações em lote. */
export function SelectionBar({
  parentId,
  selection,
  onDelete,
}: SelectionBarProps) {
  const { variants } = useMotion()
  const children = usePlaceChildren(parentId)
  const markOut = useMarkOutOfPlace()
  const move = useMoveFlow(() => selection.clear())

  const all = children.data ?? []
  const selected = all.filter((node) => selection.isSelected(node.id))
  const count = selected.length
  const disabled = count === 0

  async function markSelectedOut() {
    const done = await runWithUndo(
      markOut.mutateAsync({ data: { nodeIds: selected.map((n) => n.id) } }),
      count === 1
        ? `“${selected[0].name}” saiu do lugar.`
        : `${count} itens saíram do lugar.`,
    )
    if (done) selection.clear()
  }

  return (
    <>
      <AnimatePresence>
        {selection.active && (
          <motion.div
            role="toolbar"
            aria-label="Ações da seleção"
            variants={variants(slideUp)}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-x-0 bottom-0 z-50 space-y-2 border-t bg-card px-page pt-2 pb-safe-2 shadow-lg"
          >
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Cancelar seleção"
                onClick={selection.clear}
              >
                <X />
              </Button>
              <p aria-live="polite" className="flex-1 font-semibold">
                {count === 0
                  ? 'Nenhum selecionado'
                  : count === 1
                    ? '1 selecionado'
                    : `${count} selecionados`}
              </p>
              <Button
                variant="ghost"
                onClick={() => selection.selectAll(all.map((n) => n.id))}
              >
                Selecionar tudo
              </Button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant="outline"
                className="h-14 flex-col gap-0.5 text-xs"
                disabled={disabled}
                onClick={() =>
                  move.open(
                    selected.map(({ id, name, status, parentId }) => ({
                      id,
                      name,
                      status,
                      parentId,
                    })),
                  )
                }
              >
                <MoveRight className="size-5" aria-hidden /> Mover
              </Button>
              <Button
                variant="outline"
                className="h-14 flex-col gap-0.5 text-xs"
                disabled={disabled || markOut.isPending}
                onClick={() => void markSelectedOut()}
              >
                <MapPinOff className="size-5" aria-hidden /> Tirei do lugar
              </Button>
              <Button
                variant="destructive"
                className="h-14 flex-col gap-0.5 text-xs"
                disabled={disabled}
                onClick={() =>
                  onDelete ? onDelete(selected) : toast('Excluir: em breve')
                }
              >
                <Trash2 className="size-5" aria-hidden /> Excluir
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {move.sheet}
    </>
  )
}
