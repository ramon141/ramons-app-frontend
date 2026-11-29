'use client'

import { Toaster as Sonner, type ToasterProps } from 'sonner'
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from 'lucide-react'

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      position="bottom-center"
      // acima do botão "+" (senão o toast cobre o toque no FAB)
      offset={{
        bottom:
          'calc(env(safe-area-inset-bottom) + var(--spacing-nav) + var(--spacing-fab))',
      }}
      mobileOffset={{
        bottom:
          'calc(env(safe-area-inset-bottom) + var(--spacing-nav) + var(--spacing-fab))',
      }}
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          '--normal-bg': 'var(--color-popover)',
          '--normal-text': 'var(--color-popover-foreground)',
          '--normal-border': 'var(--color-border)',
          '--border-radius': 'var(--radius-lg)',
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: 'cn-toast',
          actionButton:
            'bg-primary! text-primary-foreground! font-medium! h-tap! px-4!',
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
