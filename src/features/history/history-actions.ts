import {
  Archive,
  ArrowLeftRight,
  Camera,
  CornerUpLeft,
  Hash,
  MapPinOff,
  MoveRight,
  PackageCheck,
  PackageOpen,
  Pencil,
  Plane,
  Plus,
  Tag,
  Trash2,
  Undo2,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import type { HistoryEntryDtoAction } from '@/api/generated/model'

type ActionStyle = { label: string; icon: LucideIcon; tone: string }

const NEUTRAL = 'bg-muted text-muted-foreground'
const GREEN = 'bg-primary/10 text-primary'
const BLUE = 'bg-info-soft text-info-soft-foreground'
const AMBER = 'bg-warning-soft text-warning-soft-foreground'

/** Ícone e cor por tipo de ação do histórico. */
export const HISTORY_ACTIONS: Record<HistoryEntryDtoAction, ActionStyle> = {
  criado: { label: 'Cadastrado', icon: Plus, tone: GREEN },
  editado: { label: 'Editado', icon: Pencil, tone: NEUTRAL },
  movido: { label: 'Movido', icon: MoveRight, tone: BLUE },
  status_alterado: { label: 'Status', icon: ArrowLeftRight, tone: NEUTRAL },
  guarda_coisas_alterado: {
    label: 'Guarda coisas',
    icon: Archive,
    tone: NEUTRAL,
  },
  desfeito: { label: 'Desfeito', icon: Undo2, tone: AMBER },
  quantidade_alterada: { label: 'Quantidade', icon: Hash, tone: NEUTRAL },
  foto_alterada: { label: 'Foto', icon: Camera, tone: NEUTRAL },
  etiquetas_alteradas: { label: 'Etiquetas', icon: Tag, tone: NEUTRAL },
  excluido: {
    label: 'Excluído',
    icon: Trash2,
    tone: 'bg-destructive/10 text-destructive',
  },
  tirado_do_lugar: { label: 'Tirado do lugar', icon: MapPinOff, tone: AMBER },
  guardado: { label: 'Guardado', icon: PackageCheck, tone: GREEN },
  emprestado: { label: 'Emprestado', icon: PackageOpen, tone: BLUE },
  fora_de_casa: { label: 'Fora de casa', icon: Plane, tone: BLUE },
  devolvido: { label: 'Devolvido', icon: CornerUpLeft, tone: GREEN },
}

const FALLBACK: ActionStyle = { label: 'Alteração', icon: Pencil, tone: NEUTRAL }

/** Estilo da ação; uma ação nova do backend ainda desconhecida não quebra a tela. */
export function getHistoryAction(action: string): ActionStyle {
  return HISTORY_ACTIONS[action as HistoryEntryDtoAction] ?? FALLBACK
}
