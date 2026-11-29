import {
  MapPinOff,
  MoreVertical,
  MoveRight,
  PackageCheck,
  PackageOpen,
  Undo2,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import type { NodeCardData } from '@/components/node-card'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { useMoveFlow } from '@/features/move/use-move-flow'

import { LendSheet } from './lend-sheet'
import { useStatusActions } from './use-status-actions'

function StatusItems({
  node,
  onMove,
  onLend,
}: {
  node: NodeCardData
  onMove: () => void
  onLend: () => void
}) {
  const status = useStatusActions()
  const away = node.status === 'emprestado' || node.status === 'fora_de_casa'

  return (
    <>
      {node.status === 'no_lugar' && (
        <DropdownMenuItem
          className="min-h-tap"
          onSelect={() => void status.markOut(node)}
        >
          <MapPinOff /> Tirei do lugar
        </DropdownMenuItem>
      )}
      {node.status === 'fora_do_lugar' && (
        <DropdownMenuItem
          className="min-h-tap"
          onSelect={() => void status.markBack(node)}
        >
          <PackageCheck /> Guardei
        </DropdownMenuItem>
      )}
      {away ? (
        <DropdownMenuItem
          className="min-h-tap"
          onSelect={() => void status.returnBack(node)}
        >
          <Undo2 /> Voltou
        </DropdownMenuItem>
      ) : (
        <DropdownMenuItem className="min-h-tap" onSelect={onLend}>
          <PackageOpen /> Emprestar / fora de casa
        </DropdownMenuItem>
      )}
      <DropdownMenuItem className="min-h-tap" onSelect={onMove}>
        <MoveRight /> Mover
      </DropdownMenuItem>
    </>
  )
}

/** Menu "⋮" do card: tirei do lugar / guardei / voltou / emprestar. */
export function NodeStatusMenu({ node }: { node: NodeCardData }) {
  const [lendOpen, setLendOpen] = useState(false)
  const move = useMoveFlow()

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Ações de ${node.name}`}
            className="rounded-full bg-background/80 backdrop-blur-sm"
          >
            <MoreVertical />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <StatusItems
            node={node}
            onMove={() =>
              move.open([{ ...node, parentId: node.parentId ?? null }])
            }
            onLend={() => {
              toast.dismiss() // o aviso de desfazer não cobre o sheet
              setLendOpen(true)
            }}
          />
        </DropdownMenuContent>
      </DropdownMenu>
      {move.sheet}
      {lendOpen && (
        <LendSheet node={node} open={lendOpen} onOpenChange={setLendOpen} />
      )}
    </>
  )
}
