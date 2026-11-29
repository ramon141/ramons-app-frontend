import { QueryClient } from '@tanstack/react-query'

import { ApiError } from '@/api/client'

/**
 * As URLs de foto da API são assinadas e valem 300 s
 * (SIGNED_URL_TTL_SECONDS, ver docs/backend-api.md). Os dados são
 * revalidados antes disso: ficam "velhos" em 2 min e, enquanto a tela
 * está aberta e visível, são relidos a cada 4 min.
 */
const SIGNED_URL_TTL_MS = 300_000
const STALE_TIME_MS = 120_000
const REFETCH_INTERVAL_MS = 240_000
const MAX_RETRIES = 2

/** Rotas sem foto não precisam ser relidas por tempo. */
const NO_POLLING_PREFIXES = ['/auth', '/health', '/tags', '/nodes/move-targets']

if (REFETCH_INTERVAL_MS >= SIGNED_URL_TTL_MS) {
  throw new Error('REFETCH_INTERVAL_MS deve ser menor que a validade das URLs')
}

/** Não repete erros 4xx (a resposta seria a mesma); repete rede e 5xx. */
export function shouldRetry(failureCount: number, error: Error) {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    return false
  }
  return failureCount < MAX_RETRIES
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: STALE_TIME_MS,
      retry: shouldRetry,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      refetchInterval: (query) => {
        const [path] = query.queryKey
        const skip =
          typeof path === 'string' &&
          NO_POLLING_PREFIXES.some((prefix) => path.startsWith(prefix))
        return skip ? false : REFETCH_INTERVAL_MS
      },
    },
    mutations: {
      retry: false,
    },
  },
})
