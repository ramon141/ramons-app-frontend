import { Loader2, Search } from 'lucide-react'
import { useState } from 'react'

import { useMoveNodes } from '@/api/generated/nodes/nodes'
import { useGetNode } from '@/api/generated'
import { BottomSheet } from '@/components/bottom-sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { runWithUndo } from '@/lib/run-with-undo'
import { useRootPlace } from '@/features/place/use-place-data'

import { MoveFolderBrowser } from './move-folder-browser'
import type { MoveNode } from './move-node'
import { MoveSearchResults } from './move-search-results'

const SEARCH_DELAY_MS = 300

type MoveSheetProps = {
  nodes: MoveNode[]
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Depois de mover com sucesso. */
  onMoved?: () => void
}

function summary(nodes: MoveNode[]) {
  return nodes.length === 1
    ? `“${nodes[0].name}”`
    : `${nodes.length} itens selecionados`
}

/**
 * Bottom sheet de mover: navega pela árvore (só lugares e itens que guardam
 * coisas) ou busca pelo nome. O próprio nó e seus descendentes não aparecem.
 */
export function MoveSheet({
  nodes,
  open,
  onOpenChange,
  onMoved,
}: MoveSheetProps) {
  const root = useRootPlace()
  const [folder, setFolder] = useState<number | null>(null)
  const [query, setQuery] = useState('')
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY_MS)
  const { mutateAsync, isPending } = useMoveNodes()

  const folderId = folder ?? root.data?.id ?? null
  const target = useGetNode(folderId ?? 0, {
    query: {
      enabled: folderId !== null,
      select: (response) =>
        response.status === 200 ? response.data : undefined,
    },
  })
  const excludeIds = nodes.map((node) => node.id)
  const alreadyThere = nodes.every((node) => node.parentId === folderId)
  const leavingOut = nodes.filter((node) => node.status === 'fora_do_lugar')

  async function move() {
    if (!target.data) return
    const destination = target.data
    const done = await runWithUndo(
      mutateAsync({ data: { nodeIds: excludeIds, targetId: destination.id } }),
      `Movido para ${destination.name}`,
    )
    if (done) {
      onOpenChange(false)
      onMoved?.()
    }
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={(next) => !isPending && onOpenChange(next)}
      title="Mover para…"
      description={summary(nodes)}
      className="h-[55dvh]"
      footer={
        <>
          <Button
            size="lg"
            disabled={isPending || !target.data || alreadyThere}
            onClick={() => void move()}
          >
            {isPending && <Loader2 className="animate-spin" aria-hidden />}
            {alreadyThere
              ? 'Já está aqui'
              : target.data
                ? `Mover para ${target.data.name}`
                : 'Mover'}
          </Button>
          <Button
            variant="ghost"
            size="lg"
            disabled={isPending}
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {leavingOut.length > 0 && (
          <p className="rounded-xl bg-warning-soft p-3 text-sm text-warning-soft-foreground">
            {leavingOut.length === 1
              ? `“${leavingOut[0].name}” está fora do lugar; ao mover, ele deixa de ficar fora do lugar.`
              : `${leavingOut.length} dos selecionados estão fora do lugar; ao mover, eles deixam de ficar fora do lugar.`}
          </p>
        )}

        <div className="relative">
          <Search
            className="pointer-events-none absolute top-3.5 left-3 size-4 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar destino pelo nome"
            aria-label="Buscar destino pelo nome"
            className="pl-9"
          />
        </div>

        {search ? (
          <MoveSearchResults
            query={search}
            excludeIds={excludeIds}
            onPick={(id) => {
              setFolder(id)
              setQuery('')
            }}
          />
        ) : folderId === null ? null : (
          <MoveFolderBrowser
            folderId={folderId}
            excludeIds={excludeIds}
            onOpen={setFolder}
          />
        )}
      </div>
    </BottomSheet>
  )
}
