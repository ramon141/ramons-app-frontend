import { useDocumentTitle } from '@/hooks/use-document-title'
import { OutOfPlaceScreen } from '@/features/out-of-place/out-of-place-screen'

export default function OutOfPlacePage() {
  useDocumentTitle('Fora do lugar')
  return <OutOfPlaceScreen />
}
