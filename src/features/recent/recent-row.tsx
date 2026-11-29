import { FilePen, MapPinOff, MoveRight, PackageCheck, Plus } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router'

import type { RecentNodeDto, RecentNodeDtoAction } from '@/api/generated/model'
import { Thumb } from '@/components/photo'
import dayjs from '@/lib/dayjs'
import { slideUp, useMotion } from '@/lib/motion'
import { nodeHref } from '@/lib/node-href'
import { prefetchNode } from '@/lib/prefetch-node'
import { cn } from '@/lib/utils'

const ACTIONS: Record<
  RecentNodeDtoAction,
  { label: string; icon: LucideIcon; tone: string }
> = {
  criado: {
    label: 'Cadastrado',
    icon: Plus,
    tone: 'bg-primary/10 text-primary',
  },
  editado: {
    label: 'Editado',
    icon: FilePen,
    tone: 'bg-muted text-muted-foreground',
  },
  movido: {
    label: 'Movido',
    icon: MoveRight,
    tone: 'bg-info-soft text-info-soft-foreground',
  },
  tirado_do_lugar: {
    label: 'Tirado do lugar',
    icon: MapPinOff,
    tone: 'bg-warning-soft text-warning-soft-foreground',
  },
  guardado: {
    label: 'Guardado',
    icon: PackageCheck,
    tone: 'bg-primary/10 text-primary',
  },
}

/** Caixa da linha; o skeleton usa a mesma. */
export const RECENT_ROW_CLASS =
  'flex min-h-tap items-center gap-3 rounded-xl border bg-card p-2 shadow-sm'

/** Linha de um nó recente: miniatura, nome, ação, tempo e caminho. */
export function RecentRow({ node }: { node: RecentNodeDto }) {
  const { variants } = useMotion()
  const action = ACTIONS[node.action]
  const Icon = action.icon

  return (
    <motion.li variants={variants(slideUp)}>
      <Link
        to={nodeHref(node)}
        draggable={false}
        onPointerEnter={() => prefetchNode({ id: node.id, kind: node.kind })}
        onPointerDown={() => prefetchNode({ id: node.id, kind: node.kind })}
        className={cn(
          RECENT_ROW_CLASS,
          'transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:bg-muted',
        )}
      >
        <div className="w-14 shrink-0">
          <Thumb src={node.thumbUrl} alt="" kind={node.kind} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="truncate text-sm font-semibold">{node.name}</h3>
          <p className="flex items-center gap-2 text-xs">
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium',
                action.tone,
              )}
            >
              <Icon className="size-3" aria-hidden />
              {action.label}
            </span>
            <span className="text-muted-foreground">
              {dayjs(node.at).fromNow()}
            </span>
          </p>
          {node.pathText && (
            <p className="truncate text-xs text-muted-foreground">
              {node.pathText}
            </p>
          )}
        </div>
      </Link>
    </motion.li>
  )
}
