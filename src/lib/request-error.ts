import { ApiError } from '@/api/client'

/** Mensagens claras para os erros especiais (`code`) do backend. */
const MESSAGE_BY_CODE: Record<string, string> = {
  INVALID_TARGET:
    'Esse destino não serve: escolha um lugar ou item que guarda coisas e que não esteja dentro do que você está movendo.',
  ROOT_NOT_MOVABLE: 'A Casa (raiz) não pode ser movida.',
  TAG_NAME_TAKEN: 'Já existe uma etiqueta com esse nome.',
}

const GENERIC_MESSAGE = 'Não foi possível concluir a operação. Tente novamente.'

/** Mensagem em português para qualquer falha de requisição. */
export function getErrorMessageFromRequest(error: Error): string {
  if (error instanceof ApiError) {
    const byCode = error.code ? MESSAGE_BY_CODE[error.code] : undefined
    if (byCode) return byCode
    if (error.status >= 500) return GENERIC_MESSAGE
    const detail = error.details?.[0]?.mensagem
    // erro de um campo só costuma repetir a mensagem geral no detalhe
    return detail && detail !== error.message
      ? `${error.message} ${detail}`
      : error.message
  }
  return GENERIC_MESSAGE
}
