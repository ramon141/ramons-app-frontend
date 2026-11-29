import { useParams } from 'react-router'

import { PlaceView } from '@/features/place/place-view'

export default function PlacePage() {
  const { id } = useParams()
  return <PlaceView id={Number(id)} />
}
