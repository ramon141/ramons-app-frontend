import { useCallback, useEffect, useRef } from 'react'
import type { PointerEvent } from 'react'

const DEFAULT_DELAY_MS = 500
const MOVE_TOLERANCE_PX = 10

type Options = { enabled: boolean; delayMs?: number }

/**
 * Segurar para ativar (ex.: modo de seleção). Rolar ou arrastar cancela.
 * Espalhe `handlers` no elemento e chame `consumeClick()` no `onClick`: devolve
 * `true` se o toque que acabou de soltar foi um "segurar" (e o clique deve ser ignorado).
 */
export function useLongPress(onLongPress: () => void, options: Options) {
  const { enabled, delayMs = DEFAULT_DELAY_MS } = options
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const origin = useRef<{ x: number; y: number } | null>(null)
  const fired = useRef(false)
  const callback = useRef(onLongPress)

  useEffect(() => {
    callback.current = onLongPress
  })

  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    origin.current = null
  }, [])

  useEffect(() => clear, [clear])

  const handlers = {
    onPointerDown: (event: PointerEvent) => {
      if (!enabled || (event.pointerType === 'mouse' && event.button !== 0)) {
        return
      }
      fired.current = false
      origin.current = { x: event.clientX, y: event.clientY }
      timer.current = setTimeout(() => {
        fired.current = true
        origin.current = null
        navigator.vibrate?.(15)
        callback.current()
      }, delayMs)
    },
    onPointerMove: (event: PointerEvent) => {
      const start = origin.current
      if (
        start &&
        Math.hypot(event.clientX - start.x, event.clientY - start.y) >
          MOVE_TOLERANCE_PX
      ) {
        clear()
      }
    },
    onPointerUp: clear,
    onPointerCancel: clear,
    onPointerLeave: clear,
  }

  const consumeClick = useCallback(() => {
    const wasLongPress = fired.current
    fired.current = false
    return wasLongPress
  }, [])

  return { handlers, consumeClick }
}
