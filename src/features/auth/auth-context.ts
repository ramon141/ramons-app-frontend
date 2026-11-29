import { createContext, useContext } from 'react'

import type { LoginRequest } from '@/api/generated/model'

export type AuthContextValue = {
  /** Verificando se já existe sessão (cookie) ao abrir o app. */
  isLoading: boolean
  isAuthenticated: boolean
  login: (credentials: LoginRequest) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth deve ser usado dentro do AuthProvider')
  return context
}
