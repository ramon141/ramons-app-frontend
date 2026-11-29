import { motion } from 'motion/react'

import { duration, slideUp, stagger, transition, useMotion } from '@/lib/motion'

/** Estado vazio comemorativo: o check verde "se desenha". */
export function AllInPlace() {
  const { variants, reduced } = useMotion()

  return (
    <motion.div
      variants={variants(stagger)}
      initial="hidden"
      animate="visible"
      className="flex flex-col items-center gap-3 px-page py-section pt-16 text-center"
    >
      <motion.div
        initial={reduced ? false : { scale: 0.3, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={transition.snappy}
        className="flex size-28 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-16"
          aria-hidden
        >
          <motion.path
            d="M5 12.5l4.5 4.5L19 7.5"
            initial={reduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ ...transition.slow, delay: duration.base }}
          />
        </svg>
      </motion.div>
      <motion.h2 variants={variants(slideUp)} className="text-xl font-semibold">
        Tudo no lugar!
      </motion.h2>
      <motion.p
        variants={variants(slideUp)}
        className="max-w-xs text-sm text-muted-foreground"
      >
        Nada fora do lugar agora. Quando você tirar algo, ele aparece aqui.
      </motion.p>
    </motion.div>
  )
}
