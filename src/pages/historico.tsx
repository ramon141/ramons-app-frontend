import { useParams } from 'react-router'

import { HistoryScreen } from '@/features/history/history-screen'

export default function HistoryPage() {
  const { id } = useParams()
  return <HistoryScreen id={Number(id)} />
}
