import { useCallback, useState } from 'react'

import {
  loadRecentSearches,
  saveRecentSearches,
  withTerm,
} from './recent-searches'

/** Buscas recentes (localStorage). */
export function useRecentSearches() {
  const [terms, setTerms] = useState(loadRecentSearches)

  const apply = useCallback((next: (current: string[]) => string[]) => {
    setTerms((current) => {
      const value = next(current)
      saveRecentSearches(value)
      return value
    })
  }, [])

  return {
    terms,
    add: useCallback(
      (term: string) => apply((c) => withTerm(c, term)),
      [apply],
    ),
    remove: useCallback(
      (term: string) => apply((c) => c.filter((item) => item !== term)),
      [apply],
    ),
    clear: useCallback(() => apply(() => []), [apply]),
  }
}
