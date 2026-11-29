import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'

import { AppShell } from '@/features/shell/app-shell'

import { ProtectedRoute, PublicOnlyRoute } from './guards'
import { HomePage, ItemPage, PlacePage } from './pages'
import { RouteErrorBoundary } from './route-error-boundary'

const SearchPage = lazy(() => import('@/pages/buscar'))
const OutOfPlacePage = lazy(() => import('@/pages/fora-do-lugar'))
const RecentPage = lazy(() => import('@/pages/recentes'))
const MorePage = lazy(() => import('@/pages/mais'))
const LoanedPage = lazy(() => import('@/pages/mais/emprestados'))
const PendingPage = lazy(() => import('@/pages/mais/pendencias'))
const LabelsPage = lazy(() => import('@/pages/mais/etiquetas'))
const HistoryPage = lazy(() => import('@/pages/historico'))
const LoginPage = lazy(() => import('@/pages/login'))
/** Página de tokens: só existe em desenvolvimento (fora do bundle de produção). */
const DesignPage = import.meta.env.DEV
  ? lazy(() => import('@/pages/design'))
  : null

export function AppRoutes() {
  const { pathname } = useLocation()

  return (
    <RouteErrorBoundary resetKey={pathname}>
      <Suspense fallback={null}>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route index element={<HomePage />} />
              <Route path="/lugar/:id" element={<PlacePage />} />
              <Route path="/item/:id" element={<ItemPage />} />
              <Route path="/buscar" element={<SearchPage />} />
              <Route path="/fora-do-lugar" element={<OutOfPlacePage />} />
              <Route path="/recentes" element={<RecentPage />} />
              <Route path="/mais" element={<MorePage />} />
              <Route path="/mais/emprestados" element={<LoanedPage />} />
              <Route path="/mais/pendencias" element={<PendingPage />} />
              <Route path="/mais/etiquetas" element={<LabelsPage />} />
              <Route path="/historico/:id" element={<HistoryPage />} />
              {DesignPage && <Route path="/design" element={<DesignPage />} />}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </RouteErrorBoundary>
  )
}
