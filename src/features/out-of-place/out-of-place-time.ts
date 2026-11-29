import type { OutOfPlaceNodeDto } from '@/api/generated/model'
import dayjs from '@/lib/dayjs'

/** "fora há 5 dias" (dayjs em pt-br); sem data, usa os dias do servidor. */
export function outSinceLabel(
  node: Pick<OutOfPlaceNodeDto, 'statusSince' | 'daysOut'>,
) {
  if (node.statusSince) {
    return `fora há ${dayjs(node.statusSince).fromNow(true)}`
  }
  if (node.daysOut < 1) return 'fora desde hoje'
  return `fora há ${dayjs().subtract(node.daysOut, 'day').fromNow(true)}`
}

export function nodeHref(node: { id: number; kind: 'lugar' | 'item' }) {
  return node.kind === 'lugar' ? `/lugar/${node.id}` : `/item/${node.id}`
}
