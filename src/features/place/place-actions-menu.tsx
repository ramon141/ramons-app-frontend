import {
  History,
  MapPinOff,
  MoreVertical,
  MoveRight,
  PackageCheck,
  Pencil,
  Share2,
  Trash2,
  Undo2,
} from 'lucide-react'

import type { NodeDtoStatus } from '@/api/generated/model'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import type { StatusHandlers } from '@/features/status/status-handlers'

import type { PlaceActions } from './use-place-actions'

type PlaceActionsMenuProps = {
  actions: Pick<PlaceActions, 'onEdit' | 'onHistory'> &
    StatusHandlers & { onMove: () => void; onDelete: () => void }
  /** Status próprio do nó: decide entre tirei do lugar / guardei / voltou. */
  status?: NodeDtoStatus
  /** A raiz não pode ser movida, ter status nem ser excluída. */
  isRoot?: boolean
  /** Itens têm o botão grande de status; o menu o omite. */
  withMarkOut?: boolean
  label?: string
}

/** Menu "⋮" de um lugar ou item (só UI; as ações chegam por callbacks). */
export function PlaceActionsMenu({
  actions,
  isRoot = false,
  status = 'no_lugar',
  withMarkOut = true,
  label = 'Ações do lugar',
}: PlaceActionsMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={label}>
          <MoreVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem className="min-h-tap" onSelect={actions.onEdit}>
          <Pencil /> Editar
        </DropdownMenuItem>
        {!isRoot && (
          <>
            <DropdownMenuItem className="min-h-tap" onSelect={actions.onMove}>
              <MoveRight /> Mover
            </DropdownMenuItem>
            {withMarkOut && status === 'no_lugar' && (
              <DropdownMenuItem
                className="min-h-tap"
                onSelect={actions.onMarkOut}
              >
                <MapPinOff /> Tirei do lugar
              </DropdownMenuItem>
            )}
            {withMarkOut && status === 'fora_do_lugar' && (
              <DropdownMenuItem
                className="min-h-tap"
                onSelect={actions.onMarkBack}
              >
                <PackageCheck /> Guardei
              </DropdownMenuItem>
            )}
            {withMarkOut &&
              (status === 'emprestado' || status === 'fora_de_casa') && (
                <DropdownMenuItem
                  className="min-h-tap"
                  onSelect={actions.onReturn}
                >
                  <Undo2 /> Voltou
                </DropdownMenuItem>
              )}
            {(status === 'no_lugar' || status === 'fora_do_lugar') && (
              <DropdownMenuItem className="min-h-tap" onSelect={actions.onLend}>
                <Share2 /> Emprestar / fora de casa
              </DropdownMenuItem>
            )}
          </>
        )}
        <DropdownMenuItem className="min-h-tap" onSelect={actions.onHistory}>
          <History /> Histórico
        </DropdownMenuItem>
        {!isRoot && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              className="min-h-tap"
              onSelect={actions.onDelete}
            >
              <Trash2 /> Excluir
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
