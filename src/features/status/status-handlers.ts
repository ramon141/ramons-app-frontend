/** Ações de status ligadas aos menus e botões das telas. */
export type StatusHandlers = {
  /** "Tirei do lugar". */
  onMarkOut: () => void
  /** "Guardei": volta ao lugar. */
  onMarkBack: () => void
  /** "Voltou" (emprestado / fora de casa). */
  onReturn: () => void
  /** Abre o sheet de emprestado / fora de casa. */
  onLend: () => void
}
