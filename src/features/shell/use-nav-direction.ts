import { useState } from 'react'
import { useLocation, useNavigationType } from 'react-router'

import { getDirection } from './navigation-direction'
import type { NavDirection, TransitionState } from './navigation-direction'

/** Posição da entrada atual no histórico (o React Router a guarda em `state.idx`). */
function historyIndex(): number | undefined {
  const idx = (window.history.state as { idx?: number } | null)?.idx
  return typeof idx === 'number' ? idx : undefined
}

/** Direção da última navegação (calculada na renderização, sem efeito). */
export function useNavDirection(): NavDirection {
  const location = useLocation()
  const navigationType = useNavigationType()
  const [tracked, setTracked] = useState<{
    pathname: string
    index: number | undefined
    direction: NavDirection
  }>({
    pathname: location.pathname,
    index: historyIndex(),
    direction: 'fade',
  })

  if (tracked.pathname !== location.pathname) {
    const index = historyIndex()
    setTracked({
      pathname: location.pathname,
      index,
      direction: getDirection({
        from: tracked.pathname,
        to: location.pathname,
        navigationType,
        state: location.state as TransitionState,
        fromIndex: tracked.index,
        toIndex: index,
      }),
    })
  }
  return tracked.direction
}
