import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { useCountOutOfPlace } from '@/api/generated/status/status'

import { OutOfPlaceBadgeContext } from './out-of-place-badge-context'

export function OutOfPlaceBadgeProvider({ children }: { children: ReactNode }) {
  const query = useCountOutOfPlace()
  const loaded = query.data?.status === 200 ? query.data.data.count : undefined
  const count = loaded ?? 0

  const [pulse, setPulse] = useState(0)
  const [previous, setPrevious] = useState(loaded)

  // Quando o número sobe (ex.: refetch trouxe mais itens), o badge pula.
  if (previous !== loaded) {
    setPrevious(loaded)
    if (previous !== undefined && count > previous) {
      setPulse((value) => value + 1)
    }
  }

  const bump = useCallback(() => setPulse((value) => value + 1), [])
  const value = useMemo(() => ({ count, pulse, bump }), [count, pulse, bump])

  return (
    <OutOfPlaceBadgeContext.Provider value={value}>
      {children}
    </OutOfPlaceBadgeContext.Provider>
  )
}
