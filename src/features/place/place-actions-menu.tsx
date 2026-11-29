import {
  History,
  MapPinOff,
  MoreVertical,
  MoveRight,
  Pencil,
  Share2,
  Trash2,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import type { PlaceActions } from './use-place-actions'

type PlaceActionsMenuProps = {
  actions: Pick<
    PlaceActions,
    'onEdit' | 'onMove' | 'onMarkOut' | 'onLend' | 'onHistory' | 'onDelete'
  >
  /** A raiz não pode ser movida, ter status nem ser excluída. */
  isRoot?: boolean
  /** Itens têm o botão grande "Tirei do lugar"; o menu o omite. */
  withMarkOut?: boolean
  label?: string
}

/** Menu "⋮" de um lugar ou item (só UI; as ações chegam por callbacks). */
export function PlaceActionsMenu({
  actions,
  isRoot = false,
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
            {withMarkOut && (
              <DropdownMenuItem
                className="min-h-tap"
                onSelect={actions.onMarkOut}
              >
                <MapPinOff /> Tirei do lugar
              </DropdownMenuItem>
            )}
            <DropdownMenuItem className="min-h-tap" onSelect={actions.onLend}>
              <Share2 /> Emprestar
            </DropdownMenuItem>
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
