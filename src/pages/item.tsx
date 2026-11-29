import { useParams } from 'react-router'

import { ItemView } from '@/features/item/item-view'

export default function ItemPage() {
  const { id } = useParams()
  return <ItemView id={Number(id)} />
}
