import { z } from 'zod'

import {
  LendNodesBody,
  lendNodesBodyNoteMax,
} from '@/api/generated/zod/status/status.zod'
import dayjs from '@/lib/dayjs'

export const DATE_FORMAT = 'YYYY-MM-DD'

/** Schema do Orval (`type`, `note`) em português, mais a data de saída. */
export const lendFormSchema = LendNodesBody.pick({ type: true }).extend({
  note: z
    .string()
    .trim()
    .min(1, 'Diga com quem ou onde está.')
    .max(
      lendNodesBodyNoteMax,
      `O texto pode ter até ${lendNodesBodyNoteMax} caracteres.`,
    ),
  date: z
    .string()
    .min(1, 'Informe a data de saída.')
    .refine((value) => !dayjs(value).isAfter(dayjs(), 'day'), {
      message: 'A data não pode ser no futuro.',
    }),
})

export type LendFormValues = z.infer<typeof lendFormSchema>

export function lendDefaults(): LendFormValues {
  return { type: 'emprestado', note: '', date: dayjs().format(DATE_FORMAT) }
}

/** Hoje: agora; outro dia: meio-dia daquele dia (ISO 8601). */
export function sinceFromDate(date: string) {
  const day = dayjs(date)
  return day.isSame(dayjs(), 'day')
    ? dayjs().toISOString()
    : day.hour(12).toISOString()
}
