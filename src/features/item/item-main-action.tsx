import { MapPinOff, PackageCheck, Undo2 } from 'lucide-react'

import type { NodeDtoStatus } from '@/api/generated/model'
import { Button } from '@/components/ui/button'

import type { StatusHandlers } from '@/features/status/status-handlers'

type ItemMainActionProps = {
  status: NodeDtoStatus
  actions: Pick<StatusHandlers, 'onMarkOut' | 'onMarkBack' | 'onReturn'>
}

/**
 * Ação principal do item, grande e logo abaixo da foto:
 * "Tirei do lugar" → "Guardei" (fora do lugar) → "Voltou" (emprestado/fora de casa).
 */
export function ItemMainAction({ status, actions }: ItemMainActionProps) {
  if (status === 'no_lugar') {
    return (
      <Button
        size="lg"
        onClick={actions.onMarkOut}
        className="h-14 w-full bg-warning text-base font-semibold text-warning-foreground hover:bg-warning/90"
      >
        <MapPinOff className="size-5" aria-hidden /> Tirei do lugar
      </Button>
    )
  }

  const back = status === 'fora_do_lugar'
  return (
    <Button
      size="lg"
      onClick={back ? actions.onMarkBack : actions.onReturn}
      className="h-14 w-full text-base font-semibold"
    >
      {back ? (
        <PackageCheck className="size-5" aria-hidden />
      ) : (
        <Undo2 className="size-5" aria-hidden />
      )}
      {back ? 'Guardei' : 'Voltou'}
    </Button>
  )
}
