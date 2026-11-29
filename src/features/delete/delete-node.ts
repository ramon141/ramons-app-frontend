import type { DeletePreviewDto } from '@/api/generated/model'

/** O que o fluxo de excluir precisa saber do nó. */
export type DeleteNode = { id: number; name: string }

export function totalInside(counts: DeletePreviewDto) {
  return counts.placesCount + counts.itemsCount
}

export function describeCounts(counts: DeletePreviewDto) {
  const parts = [
    counts.placesCount > 0 &&
      `${counts.placesCount} ${counts.placesCount === 1 ? 'lugar' : 'lugares'}`,
    counts.itemsCount > 0 &&
      `${counts.itemsCount} ${counts.itemsCount === 1 ? 'item' : 'itens'}`,
  ].filter(Boolean)
  return parts.join(' e ')
}
