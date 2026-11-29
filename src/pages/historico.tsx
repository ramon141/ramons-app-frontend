import { useParams } from 'react-router'

import { useDocumentTitle } from '@/hooks/use-document-title'
import { HistoryScreen } from '@/features/history/history-screen'

export default function HistoryPage() {
  const { id } = useParams()
  useDocumentTitle('Histórico')
  return <HistoryScreen id={Number(id)} />
}
