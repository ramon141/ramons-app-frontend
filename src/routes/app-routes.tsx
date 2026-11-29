import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'

import { AppShell } from '@/features/shell/app-shell'

import { ProtectedRoute, PublicOnlyRoute } from './guards'

const HomePage = lazy(() => import('@/pages/home'))
const PlacePage = lazy(() => import('@/pages/lugar'))
const ItemPage = lazy(() => import('@/pages/item'))
const SearchPage = lazy(() => import('@/pages/buscar'))
const OutOfPlacePage = lazy(() => import('@/pages/fora-do-lugar'))
const RecentPage = lazy(() => import('@/pages/recentes'))
const MorePage = lazy(() => import('@/pages/mais'))
const LoanedPage = lazy(() => import('@/pages/mais/emprestados'))
const PendingPage = lazy(() => import('@/pages/mais/pendencias'))
const LabelsPage = lazy(() => import('@/pages/mais/etiquetas'))
const HistoryPage = lazy(() => import('@/pages/historico'))
const LoginPage = lazy(() => import('@/pages/login'))
const DesignPage = lazy(() => import('@/pages/design'))

export function AppRoutes() {
  return (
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
            <Route path="/design" element={<DesignPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}
