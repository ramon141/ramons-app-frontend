import { useEffect } from 'react'
import { useLocation, useOutlet } from 'react-router'

import { BottomNav } from './bottom-nav'
import { OutOfPlaceBadgeProvider } from './out-of-place-badge-provider'
import { PageTransition } from './page-transition'

/** Layout autenticado: conteúdo centralizado + barra de abas fixa. */
export function AppShell() {
  const outlet = useOutlet()
  const { pathname } = useLocation()

  // Telas novas começam no topo
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <OutOfPlaceBadgeProvider>
      <div className="relative mx-auto min-h-dvh w-full max-w-2xl overflow-x-clip pt-safe-0 pb-safe-20">
        <PageTransition>{outlet}</PageTransition>
      </div>
      <BottomNav />
    </OutOfPlaceBadgeProvider>
  )
}
