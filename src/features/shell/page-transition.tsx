import { AnimatePresence, motion } from 'motion/react'
import type { Variants } from 'motion/react'
import { Suspense } from 'react'
import type { ReactNode } from 'react'
import { useLocation } from 'react-router'

import { duration, ease, useMotion } from '@/lib/motion'

import type { NavDirection } from './navigation-direction'
import { useNavDirection } from './use-nav-direction'

/** Quanto a tela de baixo anda enquanto a nova cobre (efeito paralaxe). */
const PARALLAX = '-25%'
const OFFSCREEN = '100%'

/** Parâmetros da transição, repassados às variantes (`custom`). */
type Stage = {
  direction: NavDirection
  /** Duração (s) do deslize/fade. */
  time: number
  /** Quanto a tela que sai estava rolada (px) antes do scroll voltar ao topo. */
  scroll: number
}

const slide = (stage: Stage) => ({ duration: stage.time, ease: ease.out })

/**
 * Pilha de telas (como no iOS): a tela que "sobe" fica por cima e tem fundo
 * opaco; a de baixo não desvanece, só anda com paralaxe. Ao entrar, a nova
 * está por cima; ao voltar, a que sai. Em `fade` (abas / reduzir movimento)
 * é só uma troca de opacidade.
 *
 * O `AppShell` volta o scroll ao topo ao trocar de rota; a tela que sai é
 * deslocada (`y`, sem animação) pelo que estava rolada, para não "pular".
 */
const variants: Variants = {
  enter: ({ direction }: Stage) => ({
    opacity: direction === 'fade' ? 0 : 1,
    zIndex: direction === 'back' ? 0 : 1,
    x:
      direction === 'forward' ? OFFSCREEN : direction === 'back' ? PARALLAX : 0,
  }),
  center: (stage: Stage) => ({
    opacity: 1,
    zIndex: stage.direction === 'back' ? 0 : 1,
    x: 0,
    transition: slide(stage),
  }),
  exit: (stage: Stage) => ({
    opacity: stage.direction === 'fade' ? 0 : 1,
    zIndex: stage.direction === 'back' ? 1 : 0,
    x:
      stage.direction === 'forward'
        ? PARALLAX
        : stage.direction === 'back'
          ? OFFSCREEN
          : 0,
    y: -stage.scroll,
    transition: { default: slide(stage), y: { duration: 0 } },
  }),
}

/**
 * `relative` é necessário: `z-index` só vale em elemento posicionado. Sem ele, a
 * tela que sai (que o `popLayout` torna `absolute`) pintava por cima da nova.
 *
 * Anima a troca de tela. `children` deve ser o `useOutlet()` calculado no
 * pai: assim a tela que está saindo mantém o próprio conteúdo.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const direction = useNavDirection()
  const { reduced } = useMotion()

  const effective: NavDirection = reduced ? 'fade' : direction
  const stage: Stage = {
    direction: effective,
    time: reduced ? 0 : effective === 'fade' ? duration.fast : duration.slow,
    scroll: window.scrollY,
  }

  return (
    <AnimatePresence custom={stage} mode="popLayout" initial={false}>
      <motion.div
        key={pathname}
        custom={stage}
        variants={variants}
        initial="enter"
        animate="center"
        exit="exit"
        className="relative min-h-[calc(100dvh-5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] w-full bg-background"
      >
        <Suspense fallback={null}>{children}</Suspense>
      </motion.div>
    </AnimatePresence>
  )
}
