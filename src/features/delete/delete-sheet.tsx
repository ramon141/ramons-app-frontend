import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useQueries } from '@tanstack/react-query'

import { ApiError } from '@/api/client'
import type {
  DeletePreviewDto,
  DeleteNodeStrategy,
} from '@/api/generated/model'
import {
  getPreviewNodeDeleteQueryOptions,
  useDeleteNode,
} from '@/api/generated/nodes/nodes'
import {
  invalidateAfterTreeChange,
  removeFromChildrenCache,
} from '@/api/query-keys'
import { BottomSheet } from '@/components/bottom-sheet'
import { ConfirmSheet } from '@/components/confirm-sheet'
import { Button } from '@/components/ui/button'
import { getErrorMessageFromRequest } from '@/lib/request-error'
import { toastPromise } from '@/lib/toast-promise'

import { describeCounts, totalInside } from './delete-node'
import type { DeleteNode } from './delete-node'

type DeleteSheetProps = {
  nodes: DeleteNode[]
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Depois de excluir (antes de relê-las), com os ids excluídos. */
  onDeleted?: (ids: number[]) => void
}

const EMPTY: DeletePreviewDto = { placesCount: 0, itemsCount: 0 }

function subject(nodes: DeleteNode[]) {
  return nodes.length === 1 ? `“${nodes[0].name}”` : `${nodes.length} itens`
}

/**
 * Exclusão definitiva. Sem conteúdo: só confirma. Com conteúdo (prévia ou 409
 * `NODE_NOT_EMPTY`): pergunta se o conteúdo sobe para o lugar de cima ou se
 * tudo é excluído junto, mostrando as contagens.
 */
export function DeleteSheet({
  nodes,
  open,
  onOpenChange,
  onDeleted,
}: DeleteSheetProps) {
  const { mutateAsync, isPending } = useDeleteNode()
  // contagens vindas do 409 (a prévia pode estar velha ou ter falhado)
  const [forced, setForced] = useState<Record<number, DeletePreviewDto>>({})
  const previews = useQueries({
    queries: nodes.map((node) => ({
      ...getPreviewNodeDeleteQueryOptions(node.id),
      enabled: open,
      staleTime: 0,
      refetchOnMount: 'always' as const,
    })),
  })

  const loading = previews.some((query) => query.isPending)
  const countsOf = (index: number): DeletePreviewDto => {
    const node = nodes[index]
    const response = previews[index].data
    return (
      forced[node.id] ??
      (response?.status === 200 ? response.data : undefined) ??
      EMPTY
    )
  }
  const inside = nodes.map((_, index) => countsOf(index))
  const summed: DeletePreviewDto = {
    placesCount: inside.reduce((sum, c) => sum + c.placesCount, 0),
    itemsCount: inside.reduce((sum, c) => sum + c.itemsCount, 0),
  }
  const hasContent = totalInside(summed) > 0

  function run(strategy?: DeleteNodeStrategy) {
    const deleted: number[] = []
    const job = (async () => {
      try {
        for (const [index, node] of nodes.entries()) {
          const withContent = totalInside(inside[index]) > 0
          await mutateAsync({
            id: node.id,
            params: withContent && strategy ? { strategy } : undefined,
          })
          deleted.push(node.id)
        }
      } finally {
        if (deleted.length > 0) {
          removeFromChildrenCache(deleted) // o card sai na hora
          onDeleted?.(deleted)
          await invalidateAfterTreeChange(deleted)
        }
      }
      return deleted.length
    })()

    toastPromise(job, {
      loading: 'Excluindo…',
      success: (count) => {
        onOpenChange(false)
        return count === 1 ? 'Excluído.' : `${count} itens excluídos.`
      },
      error: (error) => {
        if (error instanceof ApiError && error.code === 'NODE_NOT_EMPTY') {
          // tinha conteúdo que a prévia não mostrou: pergunta o que fazer
          const failed = nodes[deleted.length]
          const { placesCount = 0, itemsCount = 0 } = error.data ?? {}
          if (failed) {
            setForced((current) => ({
              ...current,
              [failed.id]: { placesCount, itemsCount },
            }))
          }
          return 'Esse item tem coisas dentro. Escolha o que fazer com elas.'
        }
        if (deleted.length > 0) {
          return `${deleted.length} excluído(s) antes do erro: ${getErrorMessageFromRequest(error)}`
        }
        return getErrorMessageFromRequest(error)
      },
    })
  }

  if (!hasContent) {
    return (
      <ConfirmSheet
        open={open}
        onOpenChange={(next) => !isPending && onOpenChange(next)}
        title={`Excluir ${subject(nodes)}?`}
        description={
          loading
            ? 'Verificando o que há dentro…'
            : 'A exclusão é definitiva: o item e a foto são apagados e não dá para desfazer.'
        }
        confirmLabel="Excluir"
        destructive
        loading={loading || isPending}
        onConfirm={() => run()}
      />
    )
  }

  const where = describeCounts(summed)
  return (
    <BottomSheet
      open={open}
      onOpenChange={(next) => !isPending && onOpenChange(next)}
      title={`Excluir ${subject(nodes)}?`}
      description={`Há ${where} dentro. O que fazer com o conteúdo?`}
      footer={
        <>
          <Button size="lg" disabled={isPending} onClick={() => run('move_up')}>
            {isPending && <Loader2 className="animate-spin" aria-hidden />}
            Mover o conteúdo para o lugar de cima
          </Button>
          <Button
            size="lg"
            disabled={isPending}
            onClick={() => run('delete_all')}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive/30"
          >
            Excluir tudo junto ({where})
          </Button>
          <Button
            size="lg"
            variant="ghost"
            disabled={isPending}
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
        </>
      }
    >
      <p className="text-sm text-muted-foreground">
        A exclusão é definitiva e não dá para desfazer. Excluir tudo junto
        também apaga as fotos do conteúdo.
      </p>
    </BottomSheet>
  )
}
