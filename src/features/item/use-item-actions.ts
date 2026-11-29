import { useMemo } from 'react'
import { useNavigate } from 'react-router'

export type ItemActions = {
  onEdit: () => void
  onHistory: () => void
}

/**
 * Callbacks das ações do item `itemId`. O histórico navega; editar vem
 * da tela; status, mover e excluir têm seus próprios fluxos.
 */
export function useItemActions(
  itemId: number,
  onEdit: () => void,
): ItemActions {
  const navigate = useNavigate()

  return useMemo(() => {
    return {
      onEdit,
      onHistory: () => navigate(`/historico/${itemId}`),
    }
  }, [navigate, itemId, onEdit])
}
