import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'

export type PlaceActions = {
  onEdit: () => void
  onMove: () => void
  onHistory: () => void
  onDelete: () => void
}

/**
 * Callbacks das ações do lugar `placeId`. Por enquanto só UI: o histórico
 * navega; o restante avisa que ainda não está disponível.
 */
export function usePlaceActions(
  placeId: number,
  onEdit: () => void,
): PlaceActions {
  const navigate = useNavigate()

  return useMemo(() => {
    const soon = (label: string) => () => toast(`${label}: em breve`)
    return {
      onEdit,
      onMove: soon('Mover'),
      onHistory: () => navigate(`/historico/${placeId}`),
      onDelete: soon('Excluir'),
    }
  }, [navigate, placeId, onEdit])
}
