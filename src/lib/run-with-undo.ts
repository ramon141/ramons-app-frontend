import { toast } from 'sonner'

import { ApiError } from '@/api/client'
import type {
  ErrorResponse,
  MoveResultDto,
  StatusResultDto,
} from '@/api/generated/model'
import { undoOperation } from '@/api/generated/operations/operations'
import { invalidateAfterTreeChange } from '@/api/query-keys'
import { showUndoToast } from '@/components/undo-toast'
import { getErrorMessageFromRequest } from '@/lib/request-error'
import { toastPromise } from '@/lib/toast-promise'

/** Tempo que o "Desfazer" fica na tela. */
export const UNDO_DURATION_MS = 5000

/** Resultado de uma mutação que devolve `undoToken` (status, mover). */
export type UndoableResult = StatusResultDto | MoveResultDto

type UndoableResponse = {
  status: number
  data: UndoableResult | ErrorResponse
}

function undoErrorMessage(error: Error) {
  if (error instanceof ApiError && error.code === 'ALREADY_UNDONE') {
    return 'Esta ação já foi desfeita.'
  }
  if (error instanceof ApiError && error.status === 409) {
    return 'Não foi possível desfazer: algo mudou depois.'
  }
  return getErrorMessageFromRequest(error)
}

/** Desfaz a operação e relê o que ela tocou. */
export function undoWithToast(undoToken: string) {
  toastPromise(
    undoOperation(undoToken).then(async (response) => {
      await invalidateAfterTreeChange()
      return response
    }),
    {
      loading: 'Desfazendo…',
      success: () => 'Desfeito.',
      error: undoErrorMessage,
    },
  )
}

/**
 * Executa a ação (uma mutação já disparada, ex.: `mutateAsync(...)`), mostra
 * `message` por ~5 s com "Desfazer" e invalida filhos, detalhe, contador,
 * listas, recentes e busca. Resolve `true` se a ação foi concluída; em erro
 * mostra o toast em português e resolve `false`.
 */
export async function runWithUndo(
  mutation: Promise<UndoableResponse>,
  message: string | ((result: UndoableResult) => string),
): Promise<boolean> {
  try {
    const response = await mutation
    if (!('undoToken' in response.data)) return false
    const result = response.data
    await invalidateAfterTreeChange()
    const text = typeof message === 'function' ? message(result) : message

    if (!result.undoToken) {
      toast('Nada mudou: já estava assim.')
      return true
    }
    const { undoToken } = result
    showUndoToast({
      message: text,
      duration: UNDO_DURATION_MS,
      onUndo: () => undoWithToast(undoToken),
    })
    return true
  } catch (caught) {
    toast.error(
      getErrorMessageFromRequest(
        caught instanceof Error ? caught : new Error('desconhecido'),
      ),
    )
    return false
  }
}
