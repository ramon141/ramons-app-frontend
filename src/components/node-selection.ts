/** Estado de seleção da grade (modo de seleção). */
export type NodeSelection = {
  /** Modo de seleção ligado: tocar num card marca/desmarca em vez de abrir. */
  active: boolean
  isSelected: (id: number) => boolean
  toggle: (id: number) => void
  /** Segurar um card: liga o modo e já marca esse card. */
  start: (id: number) => void
}
