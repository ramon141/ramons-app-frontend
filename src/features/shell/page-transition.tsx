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

const variants: Variants = {
  enter: (direction: NavDirection) => ({
    opacity: direction === 'fade' ? 0 : 1,
    x:
      direction === 'forward' ? OFFSCREEN : direction === 'back' ? PARALLAX : 0,
  }),
  center: { opacity: 1, x: 0 },
  exit: (direction: NavDirection) => ({
    opacity: 0,
    x:
      direction === 'forward' ? PARALLAX : direction === 'back' ? OFFSCREEN : 0,
  }),
}

/**
 * Anima a troca de tela. `children` deve ser o `useOutlet()` calculado no
 * pai: assim a tela que está saindo mantém o próprio conteúdo.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const direction = useNavDirection()
  const { reduced } = useMotion()

  const effective: NavDirection = reduced ? 'fade' : direction
  const time = effective === 'fade' ? duration.fast : duration.slow

  return (
    <AnimatePresence custom={effective} mode="popLayout" initial={false}>
      <motion.div
        key={pathname}
        custom={effective}
        variants={variants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: reduced ? 0 : time, ease: ease.out }}
        className="w-full"
      >
        <Suspense fallback={null}>{children}</Suspense>
      </motion.div>
    </AnimatePresence>
  )
}
