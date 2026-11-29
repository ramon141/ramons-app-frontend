import { useEffect, useRef, useState } from 'react'

/** Distância (px) puxada para confirmar a atualização. */
export const PULL_THRESHOLD_PX = 72
const MAX_PULL_PX = 110
/** Quanto do movimento do dedo vira deslocamento (resistência). */
const RESISTANCE = 0.5

/**
 * Puxar para atualizar: só vale com a página no topo e movimento mais
 * vertical que horizontal (o arrastar lateral dos cards não conflita).
 */
export function usePullToRefresh(onRefresh: () => Promise<void>) {
  const [distance, setDistance] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const refresh = useRef(onRefresh)
  const busy = useRef(false)

  useEffect(() => {
    refresh.current = onRefresh
  })

  useEffect(() => {
    let startX = 0
    let startY = 0
    let tracking = false
    let current = 0

    const update = (value: number) => {
      current = value
      setDistance(value)
    }

    const onStart = (event: TouchEvent) => {
      const touch = event.touches[0]
      tracking = !busy.current && window.scrollY <= 0 && !!touch
      if (!touch) return
      startX = touch.clientX
      startY = touch.clientY
    }

    const onMove = (event: TouchEvent) => {
      const touch = event.touches[0]
      if (!tracking || !touch) return
      const dy = touch.clientY - startY
      const dx = touch.clientX - startX
      if (dy <= 0 || Math.abs(dx) > dy) {
        if (current !== 0) update(0)
        return
      }
      update(Math.min(dy * RESISTANCE, MAX_PULL_PX))
    }

    const onEnd = () => {
      if (!tracking) return
      tracking = false
      const confirmed = current >= PULL_THRESHOLD_PX
      update(0)
      if (!confirmed) return
      busy.current = true
      setRefreshing(true)
      void refresh.current().finally(() => {
        busy.current = false
        setRefreshing(false)
      })
    }

    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('touchend', onEnd)
    window.addEventListener('touchcancel', onEnd)
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onEnd)
      window.removeEventListener('touchcancel', onEnd)
    }
  }, [])

  return { distance, refreshing }
}
