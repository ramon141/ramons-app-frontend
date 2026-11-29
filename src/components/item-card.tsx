import { NodeCard } from '@/components/node-card'
import type { NodeCardProps } from '@/components/node-card'

/** Card de um item (`kind: 'item'`); leva a `/item/:id`. */
export function ItemCard(props: NodeCardProps) {
  return <NodeCard {...props} />
}
