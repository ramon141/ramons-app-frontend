import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { MotionConfig } from 'motion/react'
import { BrowserRouter } from 'react-router'

import { Toaster } from '@/components/ui/sonner'
import { queryClient } from '@/lib/query-client'
import { AuthProvider } from '@/features/auth/auth-provider'
import { AppRoutes } from '@/routes/app-routes'

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* "user": respeita a preferência de reduzir movimento do sistema */}
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </BrowserRouter>
        <Toaster />
      </MotionConfig>
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  )
}
