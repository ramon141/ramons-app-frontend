import { useMemo } from 'react'
import { useNavigate } from 'react-router'

export type PlaceActions = {
  onEdit: () => void
  onHistory: () => void
}

/**
 * Callbacks das ações do lugar `placeId`. O histórico navega; editar vem
 * da tela; status, mover e excluir têm seus próprios fluxos.
 */
export function usePlaceActions(
  placeId: number,
  onEdit: () => void,
): PlaceActions {
  const navigate = useNavigate()

  return useMemo(() => {
    return {
      onEdit,
      onHistory: () => navigate(`/historico/${placeId}`),
    }
  }, [navigate, placeId, onEdit])
}
