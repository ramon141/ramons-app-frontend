import { HandHelping, ListChecks, LogOut, Tags } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'

import { useGetPending } from '@/api/generated/history/history'
import { useListLent } from '@/api/generated/status/status'
import { ConfirmSheet } from '@/components/confirm-sheet'
import { PageHeader } from '@/components/page-header'
import { useAuth } from '@/features/auth/auth-context'
import { stagger, useMotion } from '@/lib/motion'
import { getErrorMessageFromRequest } from '@/lib/request-error'
import { toastPromise } from '@/lib/toast-promise'

import { MoreRow } from './more-row'

/** Aba Mais: atalhos com contagem e saída da conta. */
export function MoreScreen() {
  const { variants } = useMotion()
  const { logout } = useAuth()
  const [confirming, setConfirming] = useState(false)
  const lent = useListLent({
    query: {
      select: (response) =>
        response.status === 200 ? response.data.length : 0,
    },
  })
  const pending = useGetPending({
    query: {
      select: (response) =>
        response.status === 200
          ? response.data.placesWithoutPhoto.length +
            response.data.emptyPlaces.length
          : 0,
    },
  })

  return (
    <main className="flex min-h-[calc(100dvh-5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] flex-col">
      <PageHeader title="Mais" />
      <motion.ul
        variants={variants(stagger)}
        initial="hidden"
        animate="visible"
        className="space-y-2 px-page pb-section md:grid md:grid-cols-2 md:gap-2 md:space-y-0"
      >
        <MoreRow
          icon={HandHelping}
          title="Emprestados"
          description="Emprestado ou fora de casa"
          count={lent.data}
          to="/mais/emprestados"
        />
        <MoreRow
          icon={ListChecks}
          title="Pendências"
          description="Lugares sem foto ou vazios"
          count={pending.data}
          to="/mais/pendencias"
        />
        <MoreRow
          icon={Tags}
          title="Gerenciar etiquetas"
          description="Renomear, trocar a cor ou excluir"
          to="/mais/etiquetas"
        />
        <MoreRow
          icon={LogOut}
          title="Sair"
          destructive
          onClick={() => setConfirming(true)}
        />
      </motion.ul>

      <p className="mt-auto px-page py-4 text-center text-xs text-muted-foreground">
        Versão {__APP_VERSION__}
      </p>

      <ConfirmSheet
        open={confirming}
        onOpenChange={setConfirming}
        title="Sair da conta?"
        description="Você precisará entrar de novo para ver seus itens neste aparelho."
        confirmLabel="Sair"
        destructive
        onConfirm={() => {
          setConfirming(false)
          toastPromise(logout(), {
            loading: 'Saindo…',
            success: () => 'Você saiu da conta.',
            error: getErrorMessageFromRequest,
          })
        }}
      />
    </main>
  )
}
