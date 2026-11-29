import { useDocumentTitle } from '@/hooks/use-document-title'
import { LentScreen } from '@/features/lent/lent-screen'

export default function LoanedPage() {
  useDocumentTitle('Emprestados')
  return <LentScreen />
}
