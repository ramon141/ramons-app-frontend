import { useState } from 'react'
import { useLocation, useNavigationType } from 'react-router'

import { getDirection } from './navigation-direction'
import type { NavDirection, TransitionState } from './navigation-direction'

/** Direção da última navegação (calculada na renderização, sem efeito). */
export function useNavDirection(): NavDirection {
  const location = useLocation()
  const navigationType = useNavigationType()
  const [tracked, setTracked] = useState<{
    pathname: string
    direction: NavDirection
  }>({ pathname: location.pathname, direction: 'fade' })

  if (tracked.pathname !== location.pathname) {
    setTracked({
      pathname: location.pathname,
      direction: getDirection({
        from: tracked.pathname,
        to: location.pathname,
        navigationType,
        state: location.state as TransitionState,
      }),
    })
  }
  return tracked.direction
}
