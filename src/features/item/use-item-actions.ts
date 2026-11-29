import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'

export type ItemActions = {
  onMarkOut: () => void
  /** "Guardei": o item volta ao lugar. */
  onMarkBack: () => void
  /** Devolvido (emprestado / fora de casa). */
  onReturn: () => void
  onEdit: () => void
  onMove: () => void
  onLend: () => void
  onHistory: () => void
  onDelete: () => void
  /** Cadastro dentro do item (quando ele guarda coisas). */
  onBatchCreate: () => void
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
      onMarkOut: soon('Tirei do lugar'),
      onMarkBack: soon('Guardei'),
      onReturn: soon('Devolvido'),
      onEdit,
      onMove: soon('Mover'),
      onLend: soon('Emprestar'),
      onHistory: () => navigate(`/historico/${itemId}`),
      onDelete: soon('Excluir'),
      onBatchCreate: soon('Cadastro em sequência'),
    }
  }, [navigate, itemId, onEdit])
}
