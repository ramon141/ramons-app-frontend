import { Loader2 } from 'lucide-react'

import { useItemContainerOff } from '@/api/generated/nodes/nodes'
import { usePreviewNodeDelete } from '@/api/generated/nodes/nodes'
import { invalidateAfterTreeChange, invalidateNode } from '@/api/query-keys'
import { BottomSheet } from '@/components/bottom-sheet'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { plural } from '@/features/place/node-links'
import { getErrorMessageFromRequest } from '@/lib/request-error'
import { toastPromise } from '@/lib/toast-promise'

type ContainerOffSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  itemId: number
  itemName: string
  /** Chamado depois que o item deixou de guardar coisas. */
  onDone: () => void
}

/**
 * Ao desmarcar "Guarda coisas" num item com conteúdo: mostra quanto há dentro
 * e pergunta se o conteúdo sobe para o lugar de cima ou é excluído junto.
 */
export function ContainerOffSheet({
  open,
  onOpenChange,
  itemId,
  itemName,
  onDone,
}: ContainerOffSheetProps) {
  const preview = usePreviewNodeDelete(itemId, {
    query: {
      enabled: open,
      refetchOnMount: 'always',
      select: (response) =>
        response.status === 200 ? response.data : undefined,
    },
  })
  const { mutateAsync, isPending } = useItemContainerOff()

  const counts = preview.data
  const inside = counts
    ? [
        counts.placesCount > 0 &&
          plural(counts.placesCount, 'lugar', 'lugares'),
        counts.itemsCount > 0 && plural(counts.itemsCount, 'item', 'itens'),
      ]
        .filter(Boolean)
        .join(' e ')
    : ''

  function run(strategy: 'move_up' | 'delete_all') {
    toastPromise(
      mutateAsync({ id: itemId, data: { strategy } }).then(async (response) => {
        await Promise.all([invalidateAfterTreeChange(), invalidateNode(itemId)])
        return response
      }),
      {
        loading: 'Atualizando…',
        success: () => {
          onOpenChange(false)
          onDone()
          return strategy === 'move_up'
            ? 'O conteúdo foi para o lugar de cima.'
            : 'O conteúdo foi excluído.'
        },
        error: getErrorMessageFromRequest,
      },
    )
  }

  const ready = !!counts && !isPending

  return (
    <BottomSheet
      open={open}
      onOpenChange={(next) => !isPending && onOpenChange(next)}
      title="E o que está dentro?"
      description={`“${itemName}” vai deixar de guardar coisas.`}
      footer={
        <>
          <Button size="lg" disabled={!ready} onClick={() => run('move_up')}>
            {isPending && <Loader2 className="animate-spin" aria-hidden />}
            Mover para o lugar de cima
          </Button>
          <Button
            size="lg"
            variant="destructive"
            disabled={!ready}
            onClick={() => run('delete_all')}
          >
            Excluir tudo junto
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
      {preview.isPending && <Skeleton className="h-6 w-2/3" />}
      {preview.isError && (
        <p role="alert" className="text-destructive">
          {getErrorMessageFromRequest(preview.error)}{' '}
          <button
            className="min-h-tap underline"
            onClick={() => void preview.refetch()}
          >
            Tentar de novo
          </button>
        </p>
      )}
      {counts && (
        <p>
          {inside ? (
            <>
              Há <strong>{inside}</strong> dentro. Você pode mover tudo para o
              lugar de cima ou excluir tudo junto (as fotos também são apagadas,
              e não dá para desfazer).
            </>
          ) : (
            'Não há nada dentro agora.'
          )}
        </p>
      )}
    </BottomSheet>
  )
}
