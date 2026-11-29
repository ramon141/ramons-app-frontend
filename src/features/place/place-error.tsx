import { CloudOff, MapPinOff } from 'lucide-react'
import { Link } from 'react-router'

import { ApiError } from '@/api/client'
import { EmptyState } from '@/components/empty-state'
import { Button } from '@/components/ui/button'

type PlaceErrorProps = {
  kind?: 'lugar' | 'item'
  error: Error | null
  onRetry: () => void
}

/** 404 → "Esse lugar não existe mais"; qualquer outro erro → tentar de novo. */
export function PlaceError({
  kind = 'lugar',
  error,
  onRetry,
}: PlaceErrorProps) {
  const notFound =
    error === null || (error instanceof ApiError && error.status === 404)

  if (notFound) {
    return (
      <EmptyState
        icon={MapPinOff}
        title={`Esse ${kind} não existe mais`}
        description="Ele pode ter sido excluído ou movido."
        action={
          <Button asChild>
            <Link to="/">Ir para o início</Link>
          </Button>
        }
        className="pt-16"
      />
    )
  }

  return (
    <EmptyState
      icon={CloudOff}
      title="Não foi possível carregar"
      description={error.message}
      action={<Button onClick={onRetry}>Tentar de novo</Button>}
      className="pt-16"
    />
  )
}
