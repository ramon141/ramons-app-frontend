import { z } from 'zod'

import { emitUnauthorized } from '@/lib/auth-events'

/**
 * Mutator do Orval (httpClient fetch). A API fica em outro domínio:
 * a base vem de VITE_API_URL.
 */
export const API_URL = import.meta.env.VITE_API_URL

if (!import.meta.env.DEV && !API_URL?.startsWith('https://')) {
  throw new Error('VITE_API_URL deve ser definida e usar HTTPS em produção.')
}

/** Rotas de sessão tratam o próprio 401 (login errado, sem sessão ao abrir). */
const AUTH_PATH = '/auth/'

const errorEnvelopeSchema = z.object({
  error: z.object({
    statusCode: z.number(),
    message: z.string(),
    code: z.string().optional(),
    details: z
      .array(
        z.object({
          campo: z.string(),
          mensagem: z.string(),
          codigo: z.string().optional(),
        }),
      )
      .optional(),
    data: z.record(z.string(), z.number()).optional(),
  }),
})

export type ApiErrorDetail = {
  campo: string
  mensagem: string
  codigo?: string
}

/** Erro padrão do app: `message` já vem em português do backend. */
export class ApiError extends Error {
  status: number
  code?: string
  details?: ApiErrorDetail[]
  data?: Record<string, number>

  constructor(params: {
    status: number
    message: string
    code?: string
    details?: ApiErrorDetail[]
    data?: Record<string, number>
  }) {
    super(params.message)
    this.name = 'ApiError'
    this.status = params.status
    this.code = params.code
    this.details = params.details
    this.data = params.data
  }
}

/** Tipo de erro usado pelos hooks gerados pelo Orval. */
export type ErrorType<TError> = TError extends Error ? ApiError : ApiError

/** Tipo do corpo enviado pelos hooks gerados pelo Orval. */
export type BodyType<TBody> = TBody

function parseJson(text: string) {
  if (!text) return undefined
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

function buildError(status: number, body: ReturnType<typeof parseJson>) {
  const parsed = errorEnvelopeSchema.safeParse(body)
  if (parsed.success) {
    const { message, code, details, data } = parsed.data.error
    return new ApiError({ status, message, code, details, data })
  }
  return new ApiError({
    status,
    message: 'Não foi possível concluir a operação. Tente novamente.',
  })
}

export async function apiClient<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers)
  // multipart: o navegador define o Content-Type (com o boundary)
  if (options.body instanceof FormData) headers.delete('Content-Type')

  let response: Response
  try {
    response = await fetch(`${API_URL}${url}`, {
      ...options,
      headers,
      // a sessão é um cookie HttpOnly: o navegador o envia, o JS nunca o lê
      credentials: 'include',
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }
    throw new ApiError({
      status: 0,
      message: 'Sem conexão com o servidor. Verifique sua internet.',
    })
  }

  const body = parseJson(await response.text())

  if (!response.ok) {
    if (response.status === 401 && !url.startsWith(AUTH_PATH)) {
      emitUnauthorized()
    }
    throw buildError(response.status, body)
  }

  return { data: body, status: response.status, headers: response.headers } as T
}
