import { TAB_ROOTS } from './tabs'

export type NavDirection = 'forward' | 'back' | 'fade'

/** Estado enviado pelas abas para pedir fade em vez de deslize. */
export type TransitionState = { transition?: 'fade' } | null

function depth(pathname: string) {
  return pathname.split('/').filter(Boolean).length
}

/**
 * Direção da transição:
 * - troca de aba (ou clique numa aba) = fade;
 * - mais fundo na hierarquia = entrar (forward); mais raso = voltar (back);
 * - mesma profundidade: voltar do navegador = back, o resto = forward.
 */
export function getDirection(params: {
  from: string
  to: string
  navigationType: 'PUSH' | 'POP' | 'REPLACE'
  state: TransitionState
}): NavDirection {
  const { from, to, navigationType, state } = params
  if (state?.transition === 'fade') return 'fade'
  if (TAB_ROOTS.includes(from) && TAB_ROOTS.includes(to)) return 'fade'

  const fromDepth = depth(from)
  const toDepth = depth(to)
  if (toDepth > fromDepth) return 'forward'
  if (toDepth < fromDepth) return 'back'
  return navigationType === 'POP' ? 'back' : 'forward'
}
