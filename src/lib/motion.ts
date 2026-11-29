import {
  useReducedMotion,
  type TargetAndTransition,
  type Transition,
  type Variants,
} from 'motion/react'

/**
 * Movimento do app. Durações em segundos, em sincronia com
 * --duration-fast/base/slow de src/index.css (150/250/350 ms).
 */
export const duration = { fast: 0.15, base: 0.25, slow: 0.35 } as const

/** Mesmas curvas de --ease-out / --ease-in-out / --ease-spring. */
export const ease = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
  spring: [0.34, 1.4, 0.64, 1],
} as const

export const transition = {
  fast: { duration: duration.fast, ease: ease.out },
  base: { duration: duration.base, ease: ease.out },
  slow: { duration: duration.slow, ease: ease.out },
  /** Sheets/drawers: assenta sem quicar. */
  sheet: { type: 'spring', stiffness: 380, damping: 36, mass: 0.9 },
  /** Elementos pequenos que "pulam" (checks, chips). */
  snappy: { type: 'spring', stiffness: 500, damping: 30 },
  /** Reordenação / layout. */
  soft: { type: 'spring', stiffness: 260, damping: 28 },
  /** Cards arrastados que voltam ao lugar. */
  swipe: { type: 'spring', stiffness: 520, damping: 34 },
} satisfies Record<string, Transition>

/** Atraso entre um item e o próximo numa cascata (s). */
export const CASCADE_STEP_S = 0.04

/** Distância padrão dos deslizes (px). */
const SLIDE = 16

export const fade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: transition.base },
  exit: { opacity: 0, transition: transition.fast },
}

export const slideUp: Variants = {
  hidden: { opacity: 0, y: SLIDE },
  visible: { opacity: 1, y: 0, transition: transition.base },
  exit: { opacity: 0, y: SLIDE, transition: transition.fast },
}

export const slideRight: Variants = {
  hidden: { opacity: 0, x: -SLIDE },
  visible: { opacity: 1, x: 0, transition: transition.base },
  exit: { opacity: 0, x: -SLIDE, transition: transition.fast },
}

/** Entra vindo da direita (ex.: novo nível do breadcrumb). */
export const slideLeft: Variants = {
  hidden: { opacity: 0, x: SLIDE },
  visible: { opacity: 1, x: 0, transition: transition.base },
  exit: { opacity: 0, x: SLIDE, transition: transition.fast },
}

/** Selo que "pula" ao aparecer (status mudou). */
export const pop: Variants = {
  hidden: { opacity: 0, scale: 0.5 },
  visible: { opacity: 1, scale: 1, transition: transition.snappy },
  exit: { opacity: 0, scale: 0.8, transition: transition.fast },
}

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: { opacity: 1, scale: 1, transition: transition.base },
  exit: { opacity: 0, scale: 0.96, transition: transition.fast },
}

/** Entrada de painel de baixo (bottom sheet) com spring. */
export const sheet: Variants = {
  hidden: { y: '100%' },
  visible: { y: 0, transition: transition.sheet },
  exit: { y: '100%', transition: transition.base },
}

/** Container que escalona os filhos (use com `item`). */
export const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } },
}

export const item: Variants = slideUp

/** Saída de linha de lista: some e fecha o vão (as vizinhas sobem). */
export const exitCollapse = {
  opacity: 0,
  scale: 0.94,
  height: 0,
  paddingBottom: 0,
  overflow: 'hidden',
  transition: transition.base,
} satisfies TargetAndTransition

/** `whileTap` que encolhe o elemento. */
export const tapShrink = { scale: 0.96, transition: transition.fast }

/** Versão sem deslocamento/escala: só opacidade, para "reduzir movimento". */
const reducedVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0 } },
  exit: { opacity: 0, transition: { duration: 0 } },
}

/**
 * Respeita "reduzir movimento" do sistema.
 * - `variants(v)`: devolve `v`, ou só fade instantâneo se reduzido.
 * - `tap`: `whileTap` pronto (undefined se reduzido).
 * - `transition(t)`: devolve `t`, ou transição instantânea se reduzido.
 */
export function useMotion() {
  const reduced = useReducedMotion() ?? false
  return {
    reduced,
    variants: (v: Variants) => (reduced ? reducedVariants : v),
    tap: reduced ? undefined : tapShrink,
    transition: (t: Transition): Transition => (reduced ? { duration: 0 } : t),
  }
}
