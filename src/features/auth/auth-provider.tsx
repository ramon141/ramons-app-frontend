import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { useLogin } from '@/api/generated/auth/auth'
import type { LoginRequest } from '@/api/generated/model'
import {
  clearSession,
  getSession,
  onUnauthorized,
  setSession,
} from '@/lib/auth-storage'
import type { StoredSession } from '@/lib/auth-storage'

import { AuthContext } from './auth-context'

/** setTimeout estoura acima de 2^31-1 ms (~24,8 dias); a sessão dura 30. */
const MAX_TIMEOUT_MS = 2_000_000_000

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const { mutateAsync } = useLogin()
  const [session, setSessionState] = useState<StoredSession | null>(getSession)

  const logout = useCallback(() => {
    clearSession()
    setSessionState(null)
    queryClient.clear()
  }, [queryClient])

  const login = useCallback(
    async (credentials: LoginRequest) => {
      const response = await mutateAsync({ data: credentials })
      if (response.status !== 200) return
      const { token, expiresAt } = response.data
      const next = { token, expiresAt }
      setSession(next)
      setSessionState(next)
    },
    [mutateAsync],
  )

  // 401 da API (o mutator já limpou o storage)
  useEffect(() => onUnauthorized(logout), [logout])

  // Token expirado = deslogado, mesmo com a aba aberta
  useEffect(() => {
    if (!session) return
    const remaining = Date.parse(session.expiresAt) - Date.now()
    const timer = window.setTimeout(
      () => {
        if (!getSession()) logout()
        else setSessionState(getSession())
      },
      Math.min(Math.max(remaining, 0), MAX_TIMEOUT_MS),
    )
    return () => window.clearTimeout(timer)
  }, [session, logout])

  const value = useMemo(
    () => ({ isAuthenticated: session !== null, login, logout }),
    [session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
