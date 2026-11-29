import { PackageOpen, PackageCheck, Plane } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router'

import type { LentNodeDto } from '@/api/generated/model'
import { Breadcrumb } from '@/components/breadcrumb'
import { Thumb } from '@/components/photo'
import { SwipeCard } from '@/components/swipe-card'
import { Button } from '@/components/ui/button'
import dayjs from '@/lib/dayjs'
import { slideUp, useMotion } from '@/lib/motion'
import { nodeHref } from '@/lib/node-href'

const TYPE = {
  emprestado: { label: 'Emprestado', icon: PackageOpen, who: 'Com' },
  fora_de_casa: { label: 'Fora de casa', icon: Plane, who: 'Em' },
} as const

type LentCardProps = {
  node: LentNodeDto
  onReturn: (node: LentNodeDto) => void
}

/** Card de algo emprestado / fora de casa, com "Voltou" e gesto de arrastar. */
export function LentCard({ node, onReturn }: LentCardProps) {
  const { variants } = useMotion()
  const type = TYPE[node.type]
  const Icon = type.icon
  const since = node.statusSince ? dayjs(node.statusSince) : undefined
  const trail = node.originPathNodes.map((step) => ({
    ...step,
    kind: 'lugar' as const,
  }))

  return (
    <motion.li
      variants={variants(slideUp)}
      exit={{
        opacity: 0,
        scale: 0.94,
        height: 0,
        paddingBottom: 0,
        overflow: 'hidden',
        transition: { duration: 0.28 },
      }}
      className="pb-3"
    >
      <SwipeCard
        action={{
          tone: 'success',
          icon: PackageCheck,
          label: 'Voltou',
          armedLabel: 'Solte para devolver',
          onTrigger: () => onReturn(node),
        }}
      >
        <article className="flex flex-col gap-2 rounded-xl border bg-card p-3 shadow-sm">
          <div className="flex gap-3">
            <Link
              to={nodeHref(node)}
              draggable={false}
              aria-label={`Abrir ${node.name}`}
              className="block w-20 shrink-0 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Thumb
                src={node.thumbUrl}
                alt=""
                kind={node.kind}
                nodeId={node.id}
              />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
              <h3 className="line-clamp-2 text-base leading-snug font-semibold">
                <Link
                  to={nodeHref(node)}
                  draggable={false}
                  className="outline-none focus-visible:underline"
                >
                  {node.name}
                </Link>
              </h3>
              <span className="inline-flex items-center gap-1 self-start rounded-full bg-info-soft px-2 py-0.5 text-xs font-medium text-info-soft-foreground">
                <Icon className="size-3" aria-hidden />
                {type.label}
              </span>
              {node.statusNote && (
                <p className="line-clamp-2 text-sm">
                  <span className="text-muted-foreground">{type.who} </span>
                  <span className="font-medium">{node.statusNote}</span>
                </p>
              )}
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            {since
              ? `Saiu em ${since.format('DD/MM/YYYY')} · fora há ${since.fromNow(true)}`
              : 'Sem data de saída'}
          </p>

          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <span className="shrink-0">Origem</span>
            <Breadcrumb items={trail} linkLast className="min-w-0 flex-1" />
          </div>

          <Button
            type="button"
            size="lg"
            className="min-h-tap w-full"
            onClick={() => onReturn(node)}
          >
            <PackageCheck aria-hidden />
            Voltou
          </Button>
        </article>
      </SwipeCard>
    </motion.li>
  )
}
