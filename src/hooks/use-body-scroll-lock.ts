import { useEffect } from 'react'

/** Trava a rolagem da página enquanto uma tela cheia está aberta por cima. */
export function useBodyScrollLock() {
  useEffect(() => {
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = previous
    }
  }, [])
}
