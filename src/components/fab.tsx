import { ListPlus, MapPin, Package, Plus } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'

import { CASCADE_STEP_S, fade, transition, useMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

type FabProps = {
  onNewPlace: () => void
  onNewItem: () => void
  onBatchCreate: () => void
  className?: string
}

type Option = { label: string; icon: LucideIcon; run: () => void }

/** Botão "+" que gira e abre as opções de cadastro. Só UI (callbacks). */
export function Fab({
  onNewPlace,
  onNewItem,
  onBatchCreate,
  className,
}: FabProps) {
  const [open, setOpen] = useState(false)
  const motionConfig = useMotion()

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const options: Option[] = [
    { label: 'Cadastro em sequência', icon: ListPlus, run: onBatchCreate },
    { label: 'Novo item', icon: Package, run: onNewItem },
    { label: 'Novo lugar', icon: MapPin, run: onNewPlace },
  ]

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            variants={motionConfig.variants(fade)}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-background/70 backdrop-blur-xs"
            aria-hidden
          />
        )}
      </AnimatePresence>

      <div
        data-fab
        className={cn(
          'fixed right-app bottom-above-nav z-50 flex flex-col items-end gap-3',
          className,
        )}
      >
        <AnimatePresence>
          {open &&
            options.map((option, index) => (
              <motion.button
                key={option.label}
                type="button"
                initial={
                  motionConfig.reduced
                    ? false
                    : { opacity: 0, scale: 0.6, y: 16 }
                }
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: 0,
                  transition: motionConfig.transition({
                    ...transition.snappy,
                    delay: index * CASCADE_STEP_S,
                  }),
                }}
                exit={{ opacity: 0, scale: 0.6, transition: transition.fast }}
                whileTap={motionConfig.tap}
                style={{ originX: 1, originY: 1 }}
                onClick={() => {
                  setOpen(false)
                  option.run()
                }}
                className="flex h-tap items-center gap-3 rounded-full bg-card py-1 pr-1 pl-4 text-sm font-medium shadow-md"
              >
                {option.label}
                <span className="flex size-9 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <option.icon className="size-4" aria-hidden />
                </span>
              </motion.button>
            ))}
        </AnimatePresence>

        <motion.button
          type="button"
          aria-label={open ? 'Fechar opções' : 'Adicionar'}
          aria-expanded={open}
          whileTap={motionConfig.tap}
          animate={{ scale: open ? 1.05 : 1 }}
          transition={motionConfig.transition(transition.snappy)}
          onClick={() => setOpen((value) => !value)}
          className="flex size-14 items-center justify-center rounded-full bg-gradient-primary text-primary-foreground shadow-lg"
        >
          <motion.span
            animate={{ rotate: open ? 135 : 0 }}
            transition={motionConfig.transition(transition.snappy)}
            className="flex"
          >
            <Plus className="size-7" aria-hidden />
          </motion.span>
        </motion.button>
      </div>
    </>
  )
}
