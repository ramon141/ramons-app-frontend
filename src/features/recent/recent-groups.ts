import type { RecentNodeDto } from '@/api/generated/model'
import dayjs from '@/lib/dayjs'

export type RecentGroup = { key: string; title: string; nodes: RecentNodeDto[] }

function titleOf(day: dayjs.Dayjs) {
  const today = dayjs().startOf('day')
  if (day.isSame(today, 'day')) return 'Hoje'
  if (day.isSame(today.subtract(1, 'day'), 'day')) return 'Ontem'
  const format = day.isSame(today, 'year')
    ? 'dddd, D [de] MMMM'
    : 'D [de] MMMM [de] YYYY'
  const text = day.format(format)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Agrupa por dia local, mantendo a ordem da API (mais recente primeiro). */
export function groupByDay(nodes: RecentNodeDto[]): RecentGroup[] {
  const groups: RecentGroup[] = []
  for (const node of nodes) {
    const day = dayjs(node.at)
    const key = day.format('YYYY-MM-DD')
    const last = groups.at(-1)
    if (last?.key === key) last.nodes.push(node)
    else groups.push({ key, title: titleOf(day), nodes: [node] })
  }
  return groups
}
