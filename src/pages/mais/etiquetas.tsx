import { useDocumentTitle } from '@/hooks/use-document-title'
import { TagsScreen } from '@/features/tags/tags-screen'

export default function LabelsPage() {
  useDocumentTitle('Etiquetas')
  return <TagsScreen />
}
