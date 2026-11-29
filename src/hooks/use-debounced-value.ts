import { useEffect, useState } from 'react'

/** Valor que só acompanha `value` depois de `delayMs` sem mudar (busca digitada). */
export function useDebouncedValue<T extends string | number>(
  value: T,
  delayMs: number,
): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
