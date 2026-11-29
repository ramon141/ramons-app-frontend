import { useDocumentTitle } from '@/hooks/use-document-title'
import { RecentScreen } from '@/features/recent/recent-screen'

export default function RecentPage() {
  useDocumentTitle('Recentes')
  return <RecentScreen />
}
