import { useEffect, useRef, useState } from 'react'

/**
 * Devolve o `ref` de um marcador no fim da lista; quando ele chega perto da
 * tela, chama `onMore`. Desligue com `enabled` enquanto carrega ou no fim:
 * ao religar, se o marcador ainda estiver à vista, carrega a próxima página.
 */
export function useInfiniteScroll(onMore: () => void, enabled: boolean) {
  const [target, setTarget] = useState<HTMLElement | null>(null)
  const callback = useRef(onMore)

  useEffect(() => {
    callback.current = onMore
  })

  useEffect(() => {
    if (!target || !enabled) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) callback.current()
      },
      { rootMargin: '300px' },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [target, enabled])

  return setTarget
}
