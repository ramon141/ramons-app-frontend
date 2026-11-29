import { NodeCard } from '@/components/node-card'
import type { NodeCardProps } from '@/components/node-card'

/** Card de um lugar (`kind: 'lugar'`); leva a `/lugar/:id`. */
export function PlaceCard(props: NodeCardProps) {
  return <NodeCard {...props} />
}
