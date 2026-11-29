import { useDocumentTitle } from '@/hooks/use-document-title'
import { PendingScreen } from '@/features/pending/pending-screen'

export default function PendingPage() {
  useDocumentTitle('Pendências')
  return <PendingScreen />
}
