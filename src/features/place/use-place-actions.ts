import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'

export type PlaceActions = {
  onNewPlace: () => void
  onBatchCreate: () => void
  onEdit: () => void
  onMove: () => void
  onMarkOut: () => void
  onLend: () => void
  onHistory: () => void
  onDelete: () => void
}

/**
 * Callbacks das ações do lugar `placeId`. Por enquanto só UI: o histórico
 * navega; o restante avisa que ainda não está disponível.
 */
export function usePlaceActions(placeId: number): PlaceActions {
  const navigate = useNavigate()

  return useMemo(() => {
    const soon = (label: string) => () => toast(`${label}: em breve`)
    return {
      onNewPlace: soon('Novo lugar aqui'),
      onBatchCreate: soon('Cadastro em sequência'),
      onEdit: soon('Editar'),
      onMove: soon('Mover'),
      onMarkOut: soon('Tirei do lugar'),
      onLend: soon('Emprestar'),
      onHistory: () => navigate(`/historico/${placeId}`),
      onDelete: soon('Excluir'),
    }
  }, [navigate, placeId])
}
