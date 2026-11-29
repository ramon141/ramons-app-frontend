/**
 * `layoutId` compartilhado entre a miniatura (card) e a foto grande do mesmo
 * nó, para a foto "expandir" na transição.
 */
export function photoLayoutId(nodeId: number) {
  return `node-photo-${nodeId}`
}
