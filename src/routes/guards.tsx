import { Navigate, Outlet, useLocation } from 'react-router'

import { useAuth } from '@/features/auth/auth-context'

type LocationState = { from?: string } | null

/** Sem sessão → /login, guardando a rota pedida para voltar depois. */
export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return null
  if (!isAuthenticated) {
    const from = location.pathname + location.search + location.hash
    return <Navigate to="/login" replace state={{ from }} />
  }
  return <Outlet />
}

/** Logado em /login → volta para a rota pedida (ou início). */
export function PublicOnlyRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return null
  if (isAuthenticated) {
    const state = location.state as LocationState
    return <Navigate to={safeFrom(state?.from)} replace />
  }
  return <Outlet />
}

/** Aceita apenas caminhos internos ("/x"), nunca "//host" ou "/\host". */
function safeFrom(from: string | undefined): string {
  if (from && from.startsWith('/') && !/^\/[/\\]/.test(from)) return from
  return '/'
}
