import { MapPinOff, PackageCheck } from 'lucide-react'

import { markBack, markOutOfPlace } from '@/api/generated/status/status'
import type { SwipeAction } from '@/components/swipe-card'
import type { NodeCardData } from '@/components/node-card'
import { runWithUndo } from '@/lib/run-with-undo'

/**
 * Ação do arrasto no card: "Tirei do lugar" (no lugar) ou "Guardei" (fora do
 * lugar). Emprestado / fora de casa não têm arrasto (usam "Voltou" no menu).
 * O Desfazer do toast protege contra o gesto acidental.
 */
export function swipeActionFor(node: NodeCardData): SwipeAction | undefined {
  const body = { nodeIds: [node.id] }
  if (node.status === 'no_lugar') {
    return {
      tone: 'warning',
      icon: MapPinOff,
      label: 'Tirei do lugar',
      armedLabel: 'Solte para tirar',
      onTrigger: () =>
        void runWithUndo(markOutOfPlace(body), `“${node.name}” saiu do lugar.`),
    }
  }
  if (node.status === 'fora_do_lugar') {
    return {
      tone: 'success',
      icon: PackageCheck,
      label: 'Guardei',
      armedLabel: 'Solte para guardar',
      onTrigger: () =>
        void runWithUndo(markBack(body), `“${node.name}” foi guardado.`),
    }
  }
  return undefined
}
