import { z } from 'zod'

const KEY = 'ramons-app:recent-searches'
const MAX = 8
const schema = z.array(z.string().max(100))

export function loadRecentSearches(): string[] {
  try {
    const parsed = schema.safeParse(
      JSON.parse(localStorage.getItem(KEY) ?? '[]'),
    )
    return parsed.success ? parsed.data.slice(0, MAX) : []
  } catch {
    return []
  }
}

export function saveRecentSearches(terms: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(terms.slice(0, MAX)))
  } catch {
    // armazenamento cheio ou bloqueado: as recentes só não persistem
  }
}

export function clearRecentSearches() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // armazenamento bloqueado: nada a limpar
  }
}

/** Põe `term` no topo, sem repetir (sem diferenciar maiúsculas). */
export function withTerm(terms: string[], term: string) {
  const clean = term.trim().slice(0, 100)
  if (clean.length < 2) return terms
  const rest = terms.filter(
    (item) => item.toLowerCase() !== clean.toLowerCase(),
  )
  return [clean, ...rest].slice(0, MAX)
}
