import type { NodeDetailDto, UpdateNodeRequest } from '@/api/generated/model'
import { toTagPayload } from '@/lib/tags'
import type { TagSelection } from '@/lib/tags'
import type { NodeFormValues } from '@/features/node-form/node-form-schema'

/** Valores iniciais do formulário a partir do nó; `photo` nula = manter. */
export function nodeToFormValues(node: NodeDetailDto): NodeFormValues {
  return {
    photo: null,
    name: node.name,
    hasQuantity: node.hasQuantity,
    quantity: node.quantity,
    description: node.description ?? '',
    notes: node.notes ?? '',
    isContainer: node.isContainer,
    tags: { existing: node.tags, created: [] },
  }
}

function sameTags(selection: TagSelection, node: NodeDetailDto) {
  if (selection.created.length > 0) return false
  const current = new Set(node.tags.map((tag) => tag.id))
  return (
    selection.existing.length === current.size &&
    selection.existing.every((tag) => current.has(tag.id))
  )
}

/**
 * Corpo do `PATCH /nodes/{id}` só com o que mudou (a lista de etiquetas, se
 * mudou, vai inteira). A raiz só envia o nome. Vazio = nada a salvar.
 */
export function toUpdateNodeRequest(
  values: NodeFormValues,
  node: NodeDetailDto,
): UpdateNodeRequest {
  const body: UpdateNodeRequest = {}
  const name = values.name.trim()
  if (name !== node.name) body.name = name
  if (node.isRoot) return body

  const description = values.description.trim() || null
  if (description !== node.description) body.description = description
  if (values.photo) {
    body.photoKey = values.photo.photoKey
    body.thumbKey = values.photo.thumbKey
  }
  if (!sameTags(values.tags, node))
    Object.assign(body, toTagPayload(values.tags))

  if (node.kind === 'item') {
    const notes = values.notes.trim() || null
    if (notes !== node.notes) body.notes = notes
    if (values.hasQuantity !== node.hasQuantity) {
      body.hasQuantity = values.hasQuantity
    }
    if (values.hasQuantity && values.quantity !== node.quantity) {
      body.quantity = values.quantity
    }
    if (values.isContainer !== node.isContainer) {
      body.isContainer = values.isContainer
    }
  }
  return body
}
