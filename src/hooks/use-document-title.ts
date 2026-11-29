import { useEffect } from 'react'

const APP_NAME = "Ramon's App"

/**
 * Define o `document.title` da página. Sem limpeza ao sair: a tela seguinte
 * define o dela (a que sai desmonta depois da animação e não pode sobrescrever).
 */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : APP_NAME
  }, [title])
}
