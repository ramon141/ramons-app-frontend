import { ApiError } from '@/api/client'

/** Mensagem amigável para falhas do login. */
export function getLoginErrorMessage(error: Error) {
  if (error instanceof ApiError) {
    if (error.status === 401) return 'Usuário ou senha incorretos.'
    if (error.status === 0) return error.message
    if (error.status >= 500) {
      return 'O servidor teve um problema. Tente novamente em instantes.'
    }
    return error.message
  }
  return 'Não foi possível entrar. Tente novamente.'
}
