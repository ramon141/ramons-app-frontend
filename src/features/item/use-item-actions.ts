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
  onNewPlace: () => void
  onNewItem: () => void
  onBatchCreate: () => void
}

/**
 * Callbacks das ações do item `itemId`. Por enquanto só UI: o histórico
 * navega; o restante avisa que ainda não está disponível.
 */
export function useItemActions(itemId: number): ItemActions {
  const navigate = useNavigate()

  return useMemo(() => {
    const soon = (label: string) => () => toast(`${label}: em breve`)
    return {
      onMarkOut: soon('Tirei do lugar'),
      onMarkBack: soon('Guardei'),
      onReturn: soon('Devolvido'),
      onEdit: soon('Editar'),
      onMove: soon('Mover'),
      onLend: soon('Emprestar'),
      onHistory: () => navigate(`/historico/${itemId}`),
      onDelete: soon('Excluir'),
      onNewPlace: soon('Novo lugar aqui'),
      onNewItem: soon('Novo item aqui'),
      onBatchCreate: soon('Cadastro em sequência'),
    }
  }, [navigate, itemId])
}
