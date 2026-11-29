import type { NodeDtoStatus } from '@/api/generated/model'

/** O mínimo que o fluxo de mover precisa saber do que está sendo movido. */
export type MoveNode = {
  id: number
  name: string
  status: NodeDtoStatus
  parentId: number | null
}
