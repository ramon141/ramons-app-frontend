import type { StoredPhotoDto } from '@/api/generated/model'
import { EMPTY_TAG_SELECTION } from '@/lib/tags'
import type { TagSelection } from '@/lib/tags'

export type BatchStatus = 'uploading' | 'saving' | 'saved' | 'error'

/** O que se preenche para cada foto: nome, se guarda coisas e etiquetas. */
export type BatchDraft = {
  name: string
  /** Id do nó em que este vai dentro; `null` = no lugar do cadastro. */
  parentNodeId: number | null
  /** Nome desse nó (para a lista); `null` junto com `parentNodeId`. */
  parentName: string | null
  isContainer: boolean
  tags: TagSelection
}

export const EMPTY_DRAFT: BatchDraft = {
  name: '',
  parentNodeId: null,
  parentName: null,
  isContainer: false,
  tags: EMPTY_TAG_SELECTION,
}

/** Um item da fila do cadastro em sequência. */
export type BatchEntry = {
  id: number
  parentId: number
  name: string
  /** Nome do item/lugar onde foi guardado, se não for o lugar do cadastro. */
  insideName: string | null
  /** Id do item criado no servidor (só depois de salvo). */
  nodeId: number | null
  isContainer: boolean
  tags: TagSelection
  /** Object URL da miniatura (primeiro a foto recortada, depois a miniatura pequena). */
  thumbUrl: string
  status: BatchStatus
  /** Em que etapa falhou; "save" não reenvia a foto. */
  failedAt: 'upload' | 'save' | null
  error: string | null
  /** Foto recortada; só existe até o envio terminar (libera memória). */
  blob: Blob | null
  photo: StoredPhotoDto | null
}

export function countBy(entries: BatchEntry[]) {
  return {
    saved: entries.filter((entry) => entry.status === 'saved').length,
    failed: entries.filter((entry) => entry.status === 'error').length,
    pending: entries.filter(
      (entry) => entry.status === 'uploading' || entry.status === 'saving',
    ).length,
  }
}

/** Destino escolhido na árvore; `nodeId: null` = o lugar onde o cadastro foi aberto. */
export type ParentChoice = { nodeId: number | null; name: string | null }

/** Caixa cadastrada nesta sessão, com o lugar onde foi guardada. */
export type CreatedContainer = {
  nodeId: number
  name: string
  parentId: number
}

/** Itens salvos nesta sessão que guardam coisas: aparecem na árvore na hora. */
export function savedContainers(entries: BatchEntry[]): CreatedContainer[] {
  return entries.flatMap((entry) =>
    entry.isContainer && entry.status === 'saved' && entry.nodeId !== null
      ? [{ nodeId: entry.nodeId, name: entry.name, parentId: entry.parentId }]
      : [],
  )
}
