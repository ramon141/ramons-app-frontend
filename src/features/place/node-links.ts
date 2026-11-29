import type { NodeDetailDto } from '@/api/generated/model'

/** Rota "voltar": o pai imediato (a raiz é `/`). */
export function parentHref(node: Pick<NodeDetailDto, 'path'>) {
  const parent = node.path.at(-1)
  if (!parent) return undefined
  return node.path.length === 1 ? '/' : `/lugar/${parent.id}`
}

export function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`
}
