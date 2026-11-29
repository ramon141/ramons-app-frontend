import type { HistoryEntryDto } from '@/api/generated/model'

/** Última entrada que traz um lugar anterior (a lista vem do mais recente). */
export function findPreviousPlace(entries: HistoryEntryDto[]) {
  return entries.find((entry) => !!entry.oldPath)
}
