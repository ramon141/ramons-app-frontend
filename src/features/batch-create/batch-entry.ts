import type { StoredPhotoDto } from '@/api/generated/model'

export type BatchStatus = 'uploading' | 'saving' | 'saved' | 'error'

/** Um item da fila do cadastro em sequência. */
export type BatchEntry = {
  id: number
  parentId: number
  name: string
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
