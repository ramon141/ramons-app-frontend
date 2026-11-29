import type { NewTagRequest, TagRefDto } from '@/api/generated/model'

/** Etiquetas escolhidas: já existentes (com dados para o chip) e novas. */
export type TagSelection = {
  existing: TagRefDto[]
  created: NewTagRequest[]
}

export const EMPTY_TAG_SELECTION: TagSelection = { existing: [], created: [] }

/** Minúsculas e sem acento, como o backend compara os nomes. */
export function normalizeTagName(name: string) {
  return name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase()
}

/** Campos `tagIds`/`newTags` do corpo de criação. */
export function toTagPayload(selection: TagSelection) {
  return {
    tagIds: selection.existing.map((tag) => tag.id),
    newTags: selection.created,
  }
}
