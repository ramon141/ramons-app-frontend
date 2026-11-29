import { useDocumentTitle } from '@/hooks/use-document-title'
import { MoreScreen } from '@/features/more/more-screen'

export default function MorePage() {
  useDocumentTitle('Mais')
  return <MoreScreen />
}
