import { Inbox, Search } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { Breadcrumb } from '@/components/breadcrumb'
import { BottomSheet } from '@/components/bottom-sheet'
import { ConfirmSheet } from '@/components/confirm-sheet'
import { EmptyState } from '@/components/empty-state'
import { Fab } from '@/components/fab'
import { NodeGrid } from '@/components/node-grid'
import { PageHeader } from '@/components/page-header'
import { Photo } from '@/components/photo'
import { StatusBadge } from '@/components/status-badge'
import { TagChip } from '@/components/tag-chip'
import { Button } from '@/components/ui/button'
import { showUndoToast } from '@/components/undo-toast'
import { LABEL_COLOR_NAMES } from '@/lib/label-colors'

import { FAKE_NODES, FAKE_PATH, SAMPLE_THUMB } from './fake-data'
import { Section } from './section'

const NO_INHERITANCE = {
  status: 'no_lugar',
  inherited: false,
  ancestor: null,
} as const

/** Vitrine dos componentes próprios, com dados falsos. */
export function ComponentsDemo() {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [level, setLevel] = useState(2)

  return (
    <>
      <Section title="PageHeader">
        <div className="-mx-page rounded-xl border">
          <PageHeader
            title="Garagem"
            subtitle="12 itens"
            back="/design"
            actions={
              <Button variant="ghost" size="icon" aria-label="Buscar">
                <Search />
              </Button>
            }
            className="static"
          />
        </div>
      </Section>

      <Section title="Breadcrumb (toque para adicionar nível)">
        <Breadcrumb items={FAKE_PATH.slice(0, level)} />
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setLevel((v) => Math.min(v + 1, FAKE_PATH.length))}
          >
            Aprofundar
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setLevel((v) => Math.max(v - 1, 1))}
          >
            Voltar nível
          </Button>
        </div>
      </Section>

      <Section title="StatusBadge e TagChip">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            status="fora_do_lugar"
            effectiveStatus={NO_INHERITANCE}
          />
          <StatusBadge
            status="fora_do_lugar"
            statusSince={FAKE_NODES[2].statusSince}
            effectiveStatus={NO_INHERITANCE}
          />
          <StatusBadge
            status="fora_do_lugar"
            statusSince={FAKE_NODES[3].statusSince}
            effectiveStatus={NO_INHERITANCE}
          />
          <StatusBadge status="emprestado" effectiveStatus={NO_INHERITANCE} />
          <StatusBadge status="fora_de_casa" effectiveStatus={NO_INHERITANCE} />
          <StatusBadge
            status="no_lugar"
            effectiveStatus={FAKE_NODES[6].effectiveStatus}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {LABEL_COLOR_NAMES.map((color) => (
            <TagChip key={color} name={color} color={color} />
          ))}
        </div>
      </Section>

      <Section title="Photo (carregada, sem foto, erro)">
        <div className="grid grid-cols-3 gap-3">
          <Photo src={SAMPLE_THUMB} alt="Exemplo" />
          <Photo src={null} alt="" kind="lugar" />
          <Photo
            src="/nao-existe.webp"
            alt=""
            onLoadError={() => toast.info('Imagem falhou: faria refetch')}
          />
        </div>
      </Section>

      <Section title="NodeGrid (PlaceCard e ItemCard)">
        <NodeGrid nodes={FAKE_NODES} className="-mx-page" />
      </Section>

      <Section title="EmptyState">
        <div className="rounded-xl border">
          <EmptyState
            icon={Inbox}
            title="Nada por aqui"
            description="Quando você guardar algo neste lugar, ele aparece aqui."
            action={<Button size="sm">Novo item</Button>}
          />
        </div>
      </Section>

      <Section title="BottomSheet, ConfirmSheet e UndoToast">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setSheetOpen(true)}>
            Abrir sheet
          </Button>
          <Button variant="outline" onClick={() => setConfirmOpen(true)}>
            Confirmar exclusão
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              showUndoToast({
                message: '3 itens movidos para Garagem',
                onUndo: () => toast.success('Desfeito'),
              })
            }
          >
            Toast com desfazer
          </Button>
        </div>
      </Section>

      <BottomSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        title="Mover para"
        description="Arraste para baixo ou toque fora para fechar."
      >
        <ul className="space-y-2">
          {['Garagem', 'Cozinha', 'Quarto'].map((name) => (
            <li key={name} className="rounded-lg bg-muted p-3">
              {name}
            </li>
          ))}
        </ul>
      </BottomSheet>

      <ConfirmSheet
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        destructive
        title="Excluir “Estojo”?"
        description="Os 4 itens dentro dele também serão excluídos."
        confirmLabel="Excluir"
        onConfirm={() => {
          setConfirmOpen(false)
          toast.success('Excluído (demonstração)')
        }}
      />

      <Fab
        onNewPlace={() => toast('Novo lugar')}
        onNewItem={() => toast('Novo item')}
        onBatchCreate={() => toast('Cadastro em sequência')}
      />
    </>
  )
}
