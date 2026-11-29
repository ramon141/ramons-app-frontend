/** Página de um nó: lugar ou item. */
export function nodeHref(node: { id: number; kind: 'lugar' | 'item' }) {
  return node.kind === 'lugar' ? `/lugar/${node.id}` : `/item/${node.id}`
}
