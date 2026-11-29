import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { MotionConfig } from 'motion/react'
import { BrowserRouter, Route, Routes } from 'react-router'

import { Toaster } from '@/components/ui/sonner'
import { queryClient } from '@/lib/query-client'
import DesignPage from '@/pages/design'

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* "user": respeita a preferência de reduzir movimento do sistema */}
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <Routes>
            <Route path="/design" element={<DesignPage />} />
            <Route
              path="*"
              element={<main className="p-page">Ramon&apos;s App</main>}
            />
          </Routes>
        </BrowserRouter>
        <Toaster />
      </MotionConfig>
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  )
}
