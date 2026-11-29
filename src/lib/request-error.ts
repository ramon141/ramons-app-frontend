import { ApiError } from '@/api/client'

/** Mensagem em português para qualquer falha de requisição. */
export function getErrorMessageFromRequest(error: Error): string {
  if (error instanceof ApiError) {
    const detail = error.details?.[0]?.mensagem
    return detail ? `${error.message} ${detail}` : error.message
  }
  return 'Não foi possível concluir a operação. Tente novamente.'
}
