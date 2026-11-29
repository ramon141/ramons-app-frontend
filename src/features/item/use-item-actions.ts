import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'

export type ItemActions = {
  onEdit: () => void
  onMove: () => void
  onHistory: () => void
  onDelete: () => void
}

/**
 * Callbacks das ações do item `itemId`. Por enquanto só UI: o histórico
 * navega; o restante avisa que ainda não está disponível.
 */
export function useItemActions(
  itemId: number,
  onEdit: () => void,
): ItemActions {
  const navigate = useNavigate()

  return useMemo(() => {
    const soon = (label: string) => () => toast(`${label}: em breve`)
    return {
      onEdit,
      onMove: soon('Mover'),
      onHistory: () => navigate(`/historico/${itemId}`),
      onDelete: soon('Excluir'),
    }
  }, [navigate, itemId, onEdit])
}
