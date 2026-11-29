import { Clock, Ellipsis, House, MapPinOff, Search } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type TabKey = 'inicio' | 'buscar' | 'fora-do-lugar' | 'recentes' | 'mais'

export type Tab = {
  key: TabKey
  label: string
  to: string
  icon: LucideIcon
  /** Prefixos de rota em que a aba aparece como ativa. */
  prefixes: string[]
}

export const TABS: Tab[] = [
  {
    key: 'inicio',
    label: 'Início',
    to: '/',
    icon: House,
    prefixes: ['/lugar', '/item', '/historico'],
  },
  { key: 'buscar', label: 'Buscar', to: '/buscar', icon: Search, prefixes: [] },
  {
    key: 'fora-do-lugar',
    label: 'Fora do lugar',
    to: '/fora-do-lugar',
    icon: MapPinOff,
    prefixes: [],
  },
  {
    key: 'recentes',
    label: 'Recentes',
    to: '/recentes',
    icon: Clock,
    prefixes: [],
  },
  { key: 'mais', label: 'Mais', to: '/mais', icon: Ellipsis, prefixes: [] },
]

export const TAB_ROOTS = TABS.map((tab) => tab.to)

function matchesPrefix(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}

export function isTabActive(tab: Tab, pathname: string) {
  if (tab.to === '/') {
    return (
      pathname === '/' || tab.prefixes.some((p) => matchesPrefix(pathname, p))
    )
  }
  return matchesPrefix(pathname, tab.to)
}
