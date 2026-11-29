import { useEffect } from 'react'
import { useLocation, useOutlet } from 'react-router'

import { preloadNodePages } from '@/routes/preload'

import { BottomNav } from './bottom-nav'
import { OutOfPlaceBadgeProvider } from './out-of-place-badge-provider'
import { PageTransition } from './page-transition'

/** Layout autenticado: conteúdo centralizado + barra de abas fixa. */
export function AppShell() {
  const outlet = useOutlet()
  const { pathname } = useLocation()

  // Com o app aberto, baixa as telas de nó: a 1ª navegação já é instantânea
  useEffect(() => {
    void preloadNodePages()
  }, [])

  // Telas novas começam no topo. Adiado um quadro: é quando a tela que sai
  // recebe o deslocamento que compensa o scroll (ver `PageTransition`); sem
  // isso ela "pula" por um quadro.
  useEffect(() => {
    const frame = requestAnimationFrame(() => window.scrollTo(0, 0))
    return () => cancelAnimationFrame(frame)
  }, [pathname])

  return (
    <OutOfPlaceBadgeProvider>
      <div className="relative mx-auto min-h-dvh w-full max-w-app overflow-x-clip pt-safe-0 pb-safe-20">
        <PageTransition>{outlet}</PageTransition>
      </div>
      <BottomNav />
    </OutOfPlaceBadgeProvider>
  )
}
