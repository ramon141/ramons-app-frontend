import { useState } from 'react'

import type { NodeSelection } from '@/components/node-selection'

type State = { scopeId: number; active: boolean; ids: number[] }

export type NodeSelectionState = NodeSelection & {
  ids: number[]
  count: number
  /** Liga o modo de seleção sem marcar nada (botão "Selecionar"). */
  begin: () => void
  clear: () => void
  selectAll: (ids: number[]) => void
}

/** Seleção dos cards de uma pasta; trocar de pasta (`scopeId`) zera tudo. */
export function useNodeSelection(scopeId: number): NodeSelectionState {
  const [stored, setStored] = useState<State>({
    scopeId,
    active: false,
    ids: [],
  })
  let state = stored
  if (stored.scopeId !== scopeId) {
    state = { scopeId, active: false, ids: [] }
    setStored(state)
  }

  const update = (change: Partial<Omit<State, 'scopeId'>>) =>
    setStored({ ...state, ...change })

  return {
    active: state.active,
    ids: state.ids,
    count: state.ids.length,
    isSelected: (id) => state.ids.includes(id),
    toggle: (id) =>
      update({
        ids: state.ids.includes(id)
          ? state.ids.filter((item) => item !== id)
          : [...state.ids, id],
      }),
    start: (id) =>
      update({
        active: true,
        ids: state.ids.includes(id) ? state.ids : [...state.ids, id],
      }),
    begin: () => update({ active: true }),
    clear: () => update({ active: false, ids: [] }),
    selectAll: (ids) => update({ ids }),
  }
}
