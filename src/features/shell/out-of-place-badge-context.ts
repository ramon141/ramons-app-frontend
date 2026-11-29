import { createContext, useContext } from 'react'

export type OutOfPlaceBadgeValue = {
  /** Itens fora do lugar (0 enquanto carrega). */
  count: number
  /** Muda a cada pulo; usado como `key` da animação do badge. */
  pulse: number
  /** Dispara o pulo do badge (ex.: logo após tirar algo do lugar). */
  bump: () => void
}

export const OutOfPlaceBadgeContext =
  createContext<OutOfPlaceBadgeValue | null>(null)

export function useOutOfPlaceBadge() {
  const context = useContext(OutOfPlaceBadgeContext)
  if (!context) {
    throw new Error('useOutOfPlaceBadge deve ser usado dentro do AppShell')
  }
  return context
}
