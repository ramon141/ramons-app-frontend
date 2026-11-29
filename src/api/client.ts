/**
 * Cliente HTTP base da API (outro domínio, configurado por VITE_API_URL).
 * Será usado como mutator pelo código gerado pelo Orval.
 */
export const API_URL = import.meta.env.VITE_API_URL

export class ApiError extends Error {
  status: number
  data: unknown

  constructor(status: number, data: unknown) {
    super(`Erro ${status} ao chamar a API`)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

export async function apiClient<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const isFormData = init?.body instanceof FormData
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...(init?.body && !isFormData
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...init?.headers,
    },
  })

  const text = await response.text()
  const data: unknown = text ? JSON.parse(text) : null

  if (!response.ok) throw new ApiError(response.status, data)
  return data as T
}
