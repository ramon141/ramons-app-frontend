import { TAB_ROOTS } from './tabs'

export type NavDirection = 'forward' | 'back' | 'fade'

/**
 * Estado enviado por links/abas para forçar a direção da transição:
 * `fade` (troca de aba) ou `back` (subir na trilha, botão "voltar").
 */
export type TransitionState = { transition?: 'fade' | 'back' } | null

function depth(pathname: string) {
  return pathname.split('/').filter(Boolean).length
}

/**
 * Direção da transição:
 * - o link pode pedir `fade` ou `back` pelo `state`;
 * - troca de aba = fade;
 * - voltar/avançar do navegador (POP) segue a posição no histórico: índice
 *   menor = back, maior = forward (vale para voltar pelo botão do navegador);
 * - senão, mais fundo na hierarquia = forward e mais raso = back; na mesma
 *   profundidade, o que não é POP é forward.
 */
export function getDirection(params: {
  from: string
  to: string
  navigationType: 'PUSH' | 'POP' | 'REPLACE'
  state: TransitionState
  /** Posição no histórico (`history.state.idx`) antes e depois. */
  fromIndex?: number
  toIndex?: number
}): NavDirection {
  const { from, to, navigationType, state, fromIndex, toIndex } = params
  if (state?.transition === 'fade') return 'fade'
  if (state?.transition === 'back') return 'back'
  if (TAB_ROOTS.includes(from) && TAB_ROOTS.includes(to)) return 'fade'

  if (
    navigationType === 'POP' &&
    fromIndex !== undefined &&
    toIndex !== undefined &&
    fromIndex !== toIndex
  ) {
    return toIndex < fromIndex ? 'back' : 'forward'
  }

  const fromDepth = depth(from)
  const toDepth = depth(to)
  if (toDepth > fromDepth) return 'forward'
  if (toDepth < fromDepth) return 'back'
  return navigationType === 'POP' ? 'back' : 'forward'
}
