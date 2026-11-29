import { toast } from 'sonner'

type ToastPromiseOptions<T> = {
  loading: string
  /** Roda quando a promise resolve; devolve o texto do toast. */
  success: (result: T) => string
  /** Roda quando a promise falha; use `getErrorMessageFromRequest`. */
  error: (error: Error) => string
}

/**
 * Toast de carregando → sucesso/erro. Não é async e não devolve a promise:
 * para agir depois dela, use `success` e/ou `error`.
 */
export function toastPromise<T>(
  promise: Promise<T>,
  { loading, success, error }: ToastPromiseOptions<T>,
): void {
  toast.promise(promise, { loading, success, error })
}
