import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type PageHeaderProps = {
  title: string
  /** Texto ou um `Skeleton` enquanto o dado carrega. */
  subtitle?: ReactNode
  /** `true` volta no histórico; uma string leva a essa rota. */
  back?: boolean | string
  /** Ações à direita (botões de ícone). */
  actions?: ReactNode
  className?: string
}

export function PageHeader({
  title,
  subtitle,
  back,
  actions,
  className,
}: PageHeaderProps) {
  const navigate = useNavigate()

  return (
    <header
      className={cn(
        'sticky top-0 z-30 flex items-center gap-2 bg-background/90 px-page py-2 backdrop-blur-sm',
        className,
      )}
    >
      {back &&
        (typeof back === 'string' ? (
          <Button asChild variant="ghost" size="icon" className="-ml-2">
            <Link to={back} state={{ transition: 'back' }} aria-label="Voltar">
              <ChevronLeft />
            </Link>
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            className="-ml-2"
            aria-label="Voltar"
            onClick={() => navigate(-1)}
          >
            <ChevronLeft />
          </Button>
        ))}

      <div className="min-w-0 flex-1">
        <h1 className="truncate text-xl font-semibold tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <div className="truncate text-sm text-muted-foreground">
            {subtitle}
          </div>
        )}
      </div>

      {actions && <div className="flex shrink-0 items-center">{actions}</div>}
    </header>
  )
}
