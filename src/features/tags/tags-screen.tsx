import { CloudOff, Tags } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

import type { TagDto } from '@/api/generated/model'
import { useDeleteTag, useListTags } from '@/api/generated/tags/tags'
import { invalidateAfterTagChange } from '@/api/query-keys'
import { ConfirmSheet } from '@/components/confirm-sheet'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { stagger, useMotion } from '@/lib/motion'
import { getErrorMessageFromRequest } from '@/lib/request-error'
import { toastPromise } from '@/lib/toast-promise'

import { TagEditSheet } from './tag-edit-sheet'
import { TagRow } from './tag-row'
import { TagsSkeleton } from './tags-skeleton'

function deleteDescription(count: number) {
  if (count === 0) return 'Nenhum item ou lugar usa esta etiqueta.'
  if (count === 1) {
    return 'Usada em 1 item ou lugar. Ela sai dele, que continua existindo.'
  }
  return `Usada em ${count} itens e lugares. Ela sai de todos, que continuam existindo.`
}

/** Gerenciar etiquetas: renomear, trocar a cor e excluir. */
export function TagsScreen() {
  const { variants } = useMotion()
  const query = useListTags({
    query: {
      select: (response) => (response.status === 200 ? response.data : []),
    },
  })
  // `tag` fica depois de fechar: o sheet some com animação
  const [edit, setEdit] = useState<{
    tag: TagDto
    open: boolean
    session: number
  } | null>(null)
  const [removal, setRemoval] = useState<{
    tag: TagDto
    open: boolean
  } | null>(null)
  const { mutateAsync, isPending } = useDeleteTag()
  const tags = query.data ?? []

  function remove(tag: TagDto) {
    toastPromise(
      mutateAsync({ id: tag.id }).then(async (response) => {
        await invalidateAfterTagChange()
        return response
      }),
      {
        loading: 'Excluindo…',
        success: () => {
          setRemoval((current) => current && { ...current, open: false })
          return `Etiqueta “${tag.name}” excluída.`
        },
        error: getErrorMessageFromRequest,
      },
    )
  }

  return (
    <main>
      <PageHeader
        title="Etiquetas"
        subtitle={
          query.data ? (
            tags.length === 1 ? (
              '1 etiqueta'
            ) : (
              `${tags.length} etiquetas`
            )
          ) : query.isPending ? (
            <Skeleton className="mt-0.5 h-4 w-24" />
          ) : undefined
        }
        back="/mais"
      />

      {query.isPending ? (
        <TagsSkeleton />
      ) : query.isError ? (
        <EmptyState
          icon={CloudOff}
          title="Não foi possível carregar"
          description={query.error.message}
          action={
            <Button onClick={() => void query.refetch()}>Tentar de novo</Button>
          }
          className="pt-16"
        />
      ) : tags.length === 0 ? (
        <EmptyState
          icon={Tags}
          title="Nenhuma etiqueta ainda"
          description="Crie etiquetas ao cadastrar ou editar um item ou lugar."
          className="pt-16"
        />
      ) : (
        <motion.ul
          variants={variants(stagger)}
          initial="hidden"
          animate="visible"
          className="px-page pb-section md:grid md:grid-cols-2 md:items-start md:gap-x-3"
        >
          <AnimatePresence initial={false}>
            {tags.map((tag) => (
              <TagRow
                key={tag.id}
                tag={tag}
                onEdit={(value) =>
                  setEdit((current) => ({
                    tag: value,
                    open: true,
                    session: (current?.session ?? 0) + 1,
                  }))
                }
                onDelete={(value) => setRemoval({ tag: value, open: true })}
              />
            ))}
          </AnimatePresence>
        </motion.ul>
      )}

      {edit && (
        <TagEditSheet
          key={edit.session}
          tag={edit.tag}
          others={tags.filter((other) => other.id !== edit.tag.id)}
          open={edit.open}
          onOpenChange={(open) =>
            setEdit((current) => current && { ...current, open })
          }
        />
      )}
      {removal && (
        <ConfirmSheet
          open={removal.open}
          onOpenChange={(open) =>
            setRemoval((current) => current && { ...current, open })
          }
          title={`Excluir “${removal.tag.name}”?`}
          description={deleteDescription(removal.tag.usageCount)}
          confirmLabel="Excluir etiqueta"
          destructive
          loading={isPending}
          onConfirm={() => remove(removal.tag)}
        />
      )}
    </main>
  )
}
