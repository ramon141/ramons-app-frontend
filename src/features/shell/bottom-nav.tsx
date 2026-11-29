import { motion } from 'motion/react'
import { Link, useLocation } from 'react-router'

import { transition, useMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

import { OutOfPlaceBadge } from './out-of-place-badge'
import { isTabActive, TABS } from './tabs'
import type { TransitionState } from './navigation-direction'

const FADE_STATE: TransitionState = { transition: 'fade' }

export function BottomNav() {
  const { pathname } = useLocation()
  const motionConfig = useMotion()

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-safe-0"
    >
      <ul className="mx-auto flex max-w-2xl">
        {TABS.map((tab) => {
          const active = isTabActive(tab, pathname)
          const Icon = tab.icon
          return (
            <li key={tab.key} className="flex-1">
              <Link
                to={tab.to}
                state={FADE_STATE}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex min-h-tap flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[0.6875rem] font-medium transition-colors',
                  active ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="tab-indicator"
                    transition={motionConfig.transition(transition.soft)}
                    className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-primary"
                  />
                )}
                <span className="relative">
                  <Icon className="size-5" aria-hidden />
                  {tab.key === 'fora-do-lugar' && <OutOfPlaceBadge />}
                </span>
                <span className="truncate">{tab.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
