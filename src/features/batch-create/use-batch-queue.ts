import { useCallback, useEffect, useRef, useState } from 'react'

import { createItem } from '@/api/generated/nodes/nodes'
import { invalidateTags } from '@/api/query-keys'
import { createLimiter } from '@/lib/limiter'
import { getErrorMessageFromRequest } from '@/lib/request-error'
import { getUploadErrorMessage, uploadPhotoBlob } from '@/lib/photo-upload'
import { toTagPayload } from '@/lib/tags'
import { makeTinyThumbnail } from '@/lib/tiny-thumbnail'

import { countBy } from './batch-entry'
import type { BatchDraft, BatchEntry } from './batch-entry'

const MAX_PARALLEL_UPLOADS = 3

type NewEntry = BatchDraft & { blob: Blob; previewUrl: string }

/**
 * Fila do cadastro em sequência: cada item envia a foto e cria o item em
 * segundo plano (até 3 envios ao mesmo tempo), sem bloquear quem fotografa o
 * próximo. Erros ficam no item e podem ser repetidos. Ao trocar de lugar ou
 * desmontar, cancela tudo e libera os object URLs; `onLeave` recebe quantos
 * itens foram salvos.
 */
export function useBatchQueue(
  parentId: number,
  callbacks: { onIdle: () => void; onLeave: (saved: number) => void },
) {
  const [entries, setEntries] = useState<BatchEntry[]>([])
  const entriesRef = useRef<BatchEntry[]>([])
  const controllers = useRef(new Map<number, AbortController>())
  const nextId = useRef(1)
  const limiter = useRef(createLimiter(MAX_PARALLEL_UPLOADS))
  const callbacksRef = useRef(callbacks)

  useEffect(() => {
    callbacksRef.current = callbacks
  })

  const commit = useCallback((next: BatchEntry[]) => {
    entriesRef.current = next
    setEntries(next)
  }, [])

  const patch = useCallback(
    (id: number, changes: Partial<BatchEntry>) => {
      commit(
        entriesRef.current.map((entry) =>
          entry.id === id ? { ...entry, ...changes } : entry,
        ),
      )
    },
    [commit],
  )

  const run = useCallback(
    async (id: number) => {
      const entry = entriesRef.current.find((item) => item.id === id)
      if (!entry) return
      controllers.current.get(id)?.abort()
      const controller = new AbortController()
      controllers.current.set(id, controller)
      const { signal } = controller

      let stage: 'upload' | 'save' = entry.photo ? 'save' : 'upload'
      patch(id, {
        status: stage === 'save' ? 'saving' : 'uploading',
        failedAt: null,
        error: null,
      })
      try {
        let photo = entry.photo
        if (!photo) {
          const blob = entry.blob
          if (!blob) throw new Error('Foto indisponível.')
          photo = await limiter.current(() => uploadPhotoBlob(blob, signal))
          if (signal.aborted) return
          patch(id, { photo, blob: null, status: 'saving' })
        }
        stage = 'save'
        const created = await createItem(
          {
            parentId: entry.parentId,
            name: entry.name,
            photoKey: photo.photoKey,
            thumbKey: photo.thumbKey,
            hasQuantity: false,
            isContainer: entry.isContainer,
            ...toTagPayload(entry.tags),
          },
          { signal },
        )
        if (signal.aborted) return
        patch(id, {
          status: 'saved',
          nodeId: created.status === 201 ? created.data.id : null,
        })
        // etiqueta nova já aparece na lista de disponíveis do próximo item
        if (entry.tags.created.length > 0) void invalidateTags()
      } catch (caught) {
        if (signal.aborted) return
        const error =
          caught instanceof Error ? caught : new Error('desconhecido')
        patch(id, {
          status: 'error',
          failedAt: stage,
          error:
            stage === 'upload'
              ? getUploadErrorMessage(error)
              : getErrorMessageFromRequest(error),
        })
      } finally {
        if (controllers.current.get(id) === controller) {
          controllers.current.delete(id)
          if (countBy(entriesRef.current).pending === 0) {
            callbacksRef.current.onIdle()
          }
        }
      }
    },
    [patch],
  )

  /** Entra na fila e começa a enviar na hora. A fila passa a ser dona do `previewUrl`. */
  const add = useCallback(
    ({
      name,
      parentNodeId,
      parentName,
      isContainer,
      tags,
      blob,
      previewUrl,
    }: NewEntry) => {
      const id = nextId.current++
      commit([
        ...entriesRef.current,
        {
          id,
          parentId: parentNodeId ?? parentId,
          nodeId: null,
          insideName: parentNodeId === null ? null : parentName,
          name,
          isContainer,
          tags,
          thumbUrl: previewUrl,
          status: 'uploading',
          failedAt: null,
          error: null,
          blob,
          photo: null,
        },
      ])
      void run(id)
      // troca a foto grande por uma miniatura de poucos KB
      makeTinyThumbnail(previewUrl)
        .then((tiny) => {
          if (entriesRef.current.some((entry) => entry.id === id)) {
            patch(id, { thumbUrl: tiny })
            URL.revokeObjectURL(previewUrl)
          } else {
            URL.revokeObjectURL(tiny)
          }
        })
        .catch(() => undefined) // sem miniatura: fica a foto recortada
    },
    [commit, parentId, patch, run],
  )

  const retry = useCallback((id: number) => void run(id), [run])

  const discard = useCallback(
    (id: number) => {
      controllers.current.get(id)?.abort()
      controllers.current.delete(id)
      const entry = entriesRef.current.find((item) => item.id === id)
      if (entry) URL.revokeObjectURL(entry.thumbUrl)
      commit(entriesRef.current.filter((item) => item.id !== id))
    },
    [commit],
  )

  /** Cancela tudo, libera os object URLs e devolve quantos foram salvos. */
  const reset = useCallback(() => {
    controllers.current.forEach((controller) => controller.abort())
    controllers.current.clear()
    const { saved } = countBy(entriesRef.current)
    entriesRef.current.forEach((entry) => URL.revokeObjectURL(entry.thumbUrl))
    commit([])
    return saved
  }, [commit])

  // Trocar de lugar ou sair da tela encerra a sessão.
  useEffect(
    () => () => {
      const saved = reset()
      if (saved > 0) callbacksRef.current.onLeave(saved)
    },
    [parentId, reset],
  )

  /** Contagem atual, lida da fila (não do último render). */
  const getCounts = useCallback(() => countBy(entriesRef.current), [])

  return {
    entries,
    add,
    retry,
    discard,
    reset,
    getCounts,
    counts: countBy(entries),
  }
}
