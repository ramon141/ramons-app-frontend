import { AlertTriangle, MapPinOff, PackageOpen, Plane } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'

import type { EffectiveStatusDto, NodeDtoStatus } from '@/api/generated/model'
import dayjs from '@/lib/dayjs'
import { pop, useMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** Depois disso fora do lugar ganha destaque maior (igual ao `isOverdue`). */
const OVERDUE_AFTER_DAYS = 7

type StatusBadgeProps = {
  status: NodeDtoStatus
  /** ISO 8601 de quando o status começou. */
  statusSince?: string | null
  effectiveStatus: EffectiveStatusDto
  className?: string
}

type Tone = 'warning' | 'info'

const TONE_CLASSES: Record<Tone, { soft: string; strong: string }> = {
  warning: {
    soft: 'bg-warning-soft text-warning-soft-foreground',
    strong: 'bg-warning text-warning-foreground',
  },
  info: {
    soft: 'bg-info-soft text-info-soft-foreground',
    strong: 'bg-info text-info-foreground',
  },
}

const OWN_LABEL = {
  fora_do_lugar: 'Fora do lugar',
  emprestado: 'Emprestado',
  fora_de_casa: 'Fora de casa',
} as const

const INHERITED_LABEL = {
  fora_do_lugar: 'Dentro de algo fora do lugar',
  emprestado: 'Dentro de algo emprestado',
  fora_de_casa: 'Dentro de algo fora de casa',
} as const

const ICONS: Record<keyof typeof OWN_LABEL, LucideIcon> = {
  fora_do_lugar: MapPinOff,
  emprestado: PackageOpen,
  fora_de_casa: Plane,
}

function toneOf(status: keyof typeof OWN_LABEL): Tone {
  return status === 'fora_do_lugar' ? 'warning' : 'info'
}

function daysLabel(days: number) {
  return days === 1 ? '1 dia' : `${days} dias`
}

export function StatusBadge({
  status,
  statusSince,
  effectiveStatus,
  className,
}: StatusBadgeProps) {
  const { variants } = useMotion()

  const inherited =
    status === 'no_lugar' &&
    effectiveStatus.inherited &&
    effectiveStatus.status !== 'no_lugar'

  if (status === 'no_lugar' && !inherited) return null

  const key = (inherited ? effectiveStatus.status : status) as
    keyof typeof OWN_LABEL | 'no_lugar'
  if (key === 'no_lugar') return null

  const tone = toneOf(key)
  let label: string = inherited ? INHERITED_LABEL[key] : OWN_LABEL[key]
  let overdue = false
  let Icon = ICONS[key]

  if (!inherited && key === 'fora_do_lugar' && statusSince) {
    const elapsed = dayjs().diff(dayjs(statusSince), 'day', true)
    const days = Math.floor(elapsed)
    if (days >= 1) label = `${label} há ${daysLabel(days)}`
    if (elapsed > OVERDUE_AFTER_DAYS) {
      overdue = true
      Icon = AlertTriangle
    }
  }

  const title = inherited
    ? effectiveStatus.ancestor?.name
      ? `Dentro de “${effectiveStatus.ancestor.name}”`
      : undefined
    : undefined

  return (
    <motion.span
      // remonta ao mudar o status: o selo novo "pula"
      key={key}
      variants={variants(pop)}
      initial="hidden"
      animate="visible"
      title={title}
      className={cn(
        'inline-flex max-w-full items-center gap-1 rounded-full text-xs font-medium',
        overdue
          ? cn('px-2.5 py-1 font-semibold', TONE_CLASSES[tone].strong)
          : cn('px-2 py-0.5', TONE_CLASSES[tone].soft),
        inherited && 'opacity-80',
        className,
      )}
    >
      <Icon className={overdue ? 'size-4' : 'size-3'} aria-hidden />
      <span className="truncate">{label}</span>
    </motion.span>
  )
}
