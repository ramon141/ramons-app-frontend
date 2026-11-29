import { motion } from 'motion/react'
import type { ReactNode } from 'react'

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { transition, useMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

type BottomSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children?: ReactNode
  /** Área fixa embaixo (botões de ação). */
  footer?: ReactNode
  className?: string
  /** `full`: ocupa a tela toda (formulários e listas longas). */
  size?: 'auto' | 'full'
  /** Abre acima de telas cheias (z-60), como o cadastro em sequência. */
  elevated?: boolean
}

/**
 * Painel que sobe de baixo (vaul): arrasta para fechar, fecha tocando fora.
 * É o padrão do app no lugar de modais. O conteúdo assenta com mola ao abrir.
 */
export function BottomSheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  className,
  size = 'auto',
  elevated = false,
}: BottomSheetProps) {
  const { reduced, transition: resolve } = useMotion()

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      // O vaul recalcula a altura com o teclado e não a devolve ao fechá-lo
      // (o painel ficava pequeno). A página já encolhe com o teclado
      // (`interactive-widget=resizes-content`), então `dvh` basta.
      repositionInputs={false}
    >
      <DrawerContent
        className={cn(
          size === 'auto' && 'rounded-t-2xl',
          elevated && 'z-70',
          size === 'full' &&
            'data-[vaul-drawer-direction=bottom]:h-dvh data-[vaul-drawer-direction=bottom]:max-h-dvh data-[vaul-drawer-direction=bottom]:rounded-none data-[vaul-drawer-direction=bottom]:border-t-0',
        )}
        overlayClassName={elevated ? 'z-70' : undefined}
        // telas cheias abertas por cima (ex.: recorte de foto) não fecham o sheet
        onInteractOutside={(event) => {
          if (
            event.target instanceof Element &&
            event.target.closest('[data-keep-open]')
          ) {
            event.preventDefault()
          }
        }}
      >
        <motion.div
          initial={reduced ? false : { y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={resolve(transition.sheet)}
          className={cn(
            'flex min-h-0 flex-1 flex-col',
            size === 'full' && 'pt-safe-0', // não fica sob a barra de status
          )}
        >
          <DrawerHeader className="text-left">
            <DrawerTitle className="text-lg font-semibold">{title}</DrawerTitle>
            {description ? (
              <DrawerDescription>{description}</DrawerDescription>
            ) : (
              <DrawerDescription className="sr-only">{title}</DrawerDescription>
            )}
          </DrawerHeader>

          {children && (
            <div
              className={cn(
                'min-h-0 overflow-y-auto px-page pb-4',
                size === 'full' && 'flex-1',
                className,
              )}
            >
              {children}
            </div>
          )}

          {footer && (
            <DrawerFooter className="pb-safe-4">{footer}</DrawerFooter>
          )}
          {!footer && <div className="pb-safe-2" />}
        </motion.div>
      </DrawerContent>
    </Drawer>
  )
}
