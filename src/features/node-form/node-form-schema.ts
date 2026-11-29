import { z } from 'zod'

import type {
  CreateItemRequest,
  CreatePlaceRequest,
} from '@/api/generated/model'
import {
  CreateItemBody,
  createItemBodyDescriptionMax,
  createItemBodyNameMax,
  createItemBodyNotesMax,
  createItemBodyQuantityMax,
  createItemBodyTagIdsMax,
} from '@/api/generated/zod/nodes/nodes.zod'
import { UploadPhotoResponse } from '@/api/generated/zod/photos/photos.zod'
import { EMPTY_TAG_SELECTION, toTagPayload } from '@/lib/tags'
import type { TagSelection } from '@/lib/tags'

/** Nome de item/lugar, com mensagens em português. */
export const nodeNameSchema = z
  .string()
  .trim()
  .min(1, 'Dê um nome.')
  .max(
    createItemBodyNameMax,
    `O nome pode ter até ${createItemBodyNameMax} caracteres.`,
  )

const baseSchema = CreateItemBody.pick({
  hasQuantity: true,
  isContainer: true,
}).extend({
  photo: UploadPhotoResponse.nullable(),
  name: nodeNameSchema,
  quantity: z
    .number()
    .int('Use um número inteiro.')
    .min(0, 'A quantidade não pode ser negativa.')
    .max(createItemBodyQuantityMax, 'Quantidade grande demais.')
    .nullable(),
  description: z
    .string()
    .max(createItemBodyDescriptionMax, 'A descrição está longa demais.'),
  notes: z
    .string()
    .max(createItemBodyNotesMax, 'As observações estão longas demais.'),
  tags: z.custom<TagSelection>(),
})

/**
 * Schema do Orval (`CreateItemBody`) reaproveitado como formulário único de
 * item/lugar, com mensagens em português. `photoRequired`: novo item exige a
 * foto; em lugares ela é opcional e, na edição, nula significa "manter".
 */
export function makeNodeFormSchema({
  photoRequired,
}: {
  photoRequired: boolean
}) {
  return baseSchema.superRefine((values, context) => {
    if (photoRequired && !values.photo) {
      context.addIssue({
        code: 'custom',
        path: ['photo'],
        message: 'Tire uma foto do item.',
      })
    }
    if (values.hasQuantity && values.quantity === null) {
      context.addIssue({
        code: 'custom',
        path: ['quantity'],
        message: 'Informe a quantidade.',
      })
    }
    if (
      values.tags.existing.length + values.tags.created.length >
      createItemBodyTagIdsMax
    ) {
      context.addIssue({
        code: 'custom',
        path: ['tags'],
        message: `Use no máximo ${createItemBodyTagIdsMax} etiquetas.`,
      })
    }
  })
}

export const newItemFormSchema = makeNodeFormSchema({ photoRequired: true })
export const optionalPhotoFormSchema = makeNodeFormSchema({
  photoRequired: false,
})

export type NodeFormValues = z.infer<typeof newItemFormSchema>

export const nodeFormDefaultValues: NodeFormValues = {
  photo: null,
  name: '',
  hasQuantity: false,
  quantity: null,
  description: '',
  notes: '',
  isContainer: false,
  tags: EMPTY_TAG_SELECTION,
}

/** Corpo de `POST /items`; `null` se a foto ainda não foi enviada. */
export function toCreateItemRequest(
  values: NodeFormValues,
  parentId: number,
): CreateItemRequest | null {
  if (!values.photo) return null
  return {
    parentId,
    name: values.name.trim(),
    photoKey: values.photo.photoKey,
    thumbKey: values.photo.thumbKey,
    description: values.description.trim() || null,
    notes: values.notes.trim() || null,
    hasQuantity: values.hasQuantity,
    quantity: values.hasQuantity ? values.quantity : null,
    isContainer: values.isContainer,
    ...toTagPayload(values.tags),
  }
}

/** Corpo de `POST /places` (a foto é opcional). */
export function toCreatePlaceRequest(
  values: NodeFormValues,
  parentId: number,
): CreatePlaceRequest {
  return {
    parentId,
    name: values.name.trim(),
    description: values.description.trim() || null,
    ...(values.photo && {
      photoKey: values.photo.photoKey,
      thumbKey: values.photo.thumbKey,
    }),
    ...toTagPayload(values.tags),
  }
}
