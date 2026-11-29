import { animate, useMotionValue } from 'motion/react'
import { useCallback, useRef } from 'react'
import type { PointerEvent, RefObject } from 'react'

import { transition } from '@/lib/motion'

const MIN_SCALE = 1
const MAX_SCALE = 4
const DOUBLE_TAP_SCALE = 2.5
const DOUBLE_TAP_MS = 300
/** Deslocamento (px) acima do qual o toque vira arrastar, não "tap". */
const TAP_SLOP = 8
const WHEEL_SENSITIVITY = 0.002
const BUTTON_STEP = 1.5

type Point = { x: number; y: number }

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/**
 * Zoom e arraste de uma imagem dentro de `stage`: pinça (2 dedos), arrastar
 * quando ampliada, toque duplo, roda do mouse e botões. Devolve os motion
 * values para o `style` da imagem e os handlers para o palco.
 * Com `reduced`, as mudanças são instantâneas.
 */
export function useZoomPan(
  stage: RefObject<HTMLElement | null>,
  reduced: boolean,
) {
  const scale = useMotionValue(MIN_SCALE)
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const pointers = useRef(new Map<number, Point>())
  const pinch = useRef<{ distance: number; scale: number } | null>(null)
  const tap = useRef({ time: 0, start: null as Point | null, moved: 0 })

  /** Mantém a imagem dentro da área visível para a escala atual. */
  const clampPan = useCallback(() => {
    const box = stage.current?.getBoundingClientRect()
    if (!box) return
    const limitX = ((scale.get() - 1) * box.width) / 2
    const limitY = ((scale.get() - 1) * box.height) / 2
    x.set(clamp(x.get(), -limitX, limitX))
    y.set(clamp(y.get(), -limitY, limitY))
  }, [stage, scale, x, y])

  const go = useCallback(
    (target: { scale: number; x: number; y: number }) => {
      const options = reduced ? { duration: 0 } : transition.base
      void animate(scale, target.scale, options)
      void animate(x, target.x, options)
      void animate(y, target.y, options)
    },
    [reduced, scale, x, y],
  )

  /** Amplia até `next`, mantendo `focus` (relativo ao centro) no mesmo lugar. */
  const zoomTo = useCallback(
    (next: number, focus: Point = { x: 0, y: 0 }) => {
      const target = clamp(next, MIN_SCALE, MAX_SCALE)
      if (target === MIN_SCALE) return go({ scale: 1, x: 0, y: 0 })
      const box = stage.current?.getBoundingClientRect()
      const ratio = target / scale.get()
      const limitX = box ? ((target - 1) * box.width) / 2 : Infinity
      const limitY = box ? ((target - 1) * box.height) / 2 : Infinity
      go({
        scale: target,
        x: clamp(focus.x - (focus.x - x.get()) * ratio, -limitX, limitX),
        y: clamp(focus.y - (focus.y - y.get()) * ratio, -limitY, limitY),
      })
    },
    [go, scale, stage, x, y],
  )

  const relativeToCenter = (event: PointerEvent): Point => {
    const box = stage.current?.getBoundingClientRect()
    if (!box) return { x: 0, y: 0 }
    return {
      x: event.clientX - (box.left + box.width / 2),
      y: event.clientY - (box.top + box.height / 2),
    }
  }

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // ponteiro já inativo: o gesto segue sem captura
    }
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    })
    if (pointers.current.size === 1) {
      tap.current.start = { x: event.clientX, y: event.clientY }
      tap.current.moved = 0
    }
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      pinch.current = {
        distance: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        scale: scale.get(),
      }
      tap.current.moved = Infinity // pinça não é "tap"
    }
  }

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const previous = pointers.current.get(event.pointerId)
    if (!previous) return
    const point = { x: event.clientX, y: event.clientY }
    pointers.current.set(event.pointerId, point)

    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()]
      const distance = Math.hypot(a.x - b.x, a.y - b.y)
      scale.set(
        clamp(
          (pinch.current.scale * distance) / pinch.current.distance,
          MIN_SCALE,
          MAX_SCALE,
        ),
      )
      clampPan()
      return
    }

    const dx = point.x - previous.x
    const dy = point.y - previous.y
    tap.current.moved += Math.abs(dx) + Math.abs(dy)
    if (scale.get() > MIN_SCALE) {
      x.set(x.get() + dx)
      y.set(y.get() + dy)
      clampPan()
    }
  }

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    const wasSingle = pointers.current.size === 1
    pointers.current.delete(event.pointerId)
    if (pointers.current.size < 2) pinch.current = null

    if (scale.get() <= MIN_SCALE + 0.02 && pointers.current.size === 0) {
      go({ scale: 1, x: 0, y: 0 })
    }

    if (wasSingle && tap.current.moved < TAP_SLOP) {
      const now = event.timeStamp
      if (now - tap.current.time < DOUBLE_TAP_MS) {
        tap.current.time = 0
        zoomTo(
          scale.get() > MIN_SCALE ? MIN_SCALE : DOUBLE_TAP_SCALE,
          relativeToCenter(event),
        )
      } else {
        tap.current.time = now
      }
    }
  }

  const onPointerCancel = (event: PointerEvent<HTMLElement>) => {
    pointers.current.delete(event.pointerId)
    pinch.current = null
  }

  const onWheel = (event: React.WheelEvent<HTMLElement>) => {
    const box = stage.current?.getBoundingClientRect()
    if (!box) return
    zoomTo(scale.get() * Math.exp(-event.deltaY * WHEEL_SENSITIVITY), {
      x: event.clientX - (box.left + box.width / 2),
      y: event.clientY - (box.top + box.height / 2),
    })
  }

  return {
    scale,
    x,
    y,
    zoomIn: () => zoomTo(scale.get() * BUTTON_STEP),
    zoomOut: () => zoomTo(scale.get() / BUTTON_STEP),
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onWheel,
    },
  }
}
