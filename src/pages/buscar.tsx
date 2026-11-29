import { useDocumentTitle } from '@/hooks/use-document-title'
import { SearchScreen } from '@/features/search/search-screen'

export default function SearchPage() {
  useDocumentTitle('Buscar')
  return <SearchScreen />
}
