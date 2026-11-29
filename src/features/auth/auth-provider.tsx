import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { getMe, useLogin, useLogout } from '@/api/generated/auth/auth'
import type { LoginRequest } from '@/api/generated/model'
import { clearRecentSearches } from '@/features/search/recent-searches'
import { ApiError } from '@/api/client'
import {
  broadcastLogout,
  onRemoteLogout,
  onUnauthorized,
} from '@/lib/auth-events'
import { purgeLegacySession } from '@/lib/legacy-session'

import { AuthContext } from './auth-context'

/** setTimeout estoura acima de 2^31-1 ms (~24,8 dias); a sessão dura 30. */
const MAX_TIMEOUT_MS = 2_000_000_000

type SessionState =
  | { status: 'loading' }
  | { status: 'anonymous' }
  | { status: 'authenticated'; expiresAt: string }

const ANONYMOUS: SessionState = { status: 'anonymous' }

/**
 * O JWT fica em cookie HttpOnly (o JavaScript não o lê). Por isso a sessão é
 * descoberta perguntando à API (`GET /auth/me`) ao abrir o app.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const { mutateAsync: signIn } = useLogin()
  const { mutateAsync: signOut } = useLogout()
  const [session, setSession] = useState<SessionState>({ status: 'loading' })

  const endSession = useCallback(() => {
    setSession(ANONYMOUS)
    queryClient.clear()
    clearRecentSearches()
  }, [queryClient])

  const logout = useCallback(async () => {
    try {
      await signOut() // a API apaga o cookie; só ela consegue
    } catch (error) {
      // Falhou (ex.: sem rede): o cookie pode seguir válido, então a sessão
      // local é mantida e o erro sobe para o usuário tentar de novo.
      // 401 = a sessão já tinha acabado no servidor.
      if (!(error instanceof ApiError && error.status === 401)) throw error
    }
    endSession()
    broadcastLogout()
  }, [signOut, endSession])

  const login = useCallback(
    async (credentials: LoginRequest) => {
      const response = await signIn({ data: credentials })
      if (response.status !== 200) return
      setSession({
        status: 'authenticated',
        expiresAt: response.data.expiresAt,
      })
    },
    [signIn],
  )

  // Ao abrir: já existe sessão? (também apaga o JWT antigo do localStorage)
  useEffect(() => {
    purgeLegacySession()
    const controller = new AbortController()
    getMe({ signal: controller.signal })
      .then((response) =>
        setSession(
          response.status === 200
            ? { status: 'authenticated', expiresAt: response.data.expiresAt }
            : ANONYMOUS,
        ),
      )
      .catch((error: Error) => {
        if (error.name !== 'AbortError') setSession(ANONYMOUS)
      })
    return () => controller.abort()
  }, [])

  // 401 em qualquer chamada: a sessão acabou
  useEffect(() => onUnauthorized(endSession), [endSession])

  // Logout em outra aba: esta também sai
  useEffect(() => onRemoteLogout(endSession), [endSession])

  // Sessão expirada = deslogado, mesmo com a aba aberta
  useEffect(() => {
    if (session.status !== 'authenticated') return
    const remaining = Date.parse(session.expiresAt) - Date.now()
    const timer = window.setTimeout(
      () => {
        if (Date.parse(session.expiresAt) <= Date.now()) endSession()
        else setSession({ ...session }) // ainda falta: rearma o timer
      },
      Math.min(Math.max(remaining, 0), MAX_TIMEOUT_MS),
    )
    return () => window.clearTimeout(timer)
  }, [session, endSession])

  const value = useMemo(
    () => ({
      isLoading: session.status === 'loading',
      isAuthenticated: session.status === 'authenticated',
      login,
      logout,
    }),
    [session.status, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
