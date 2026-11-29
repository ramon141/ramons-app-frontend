import { ChevronDown } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useId, useState } from 'react'
import { Link } from 'react-router'

import type { ContentNodeDto } from '@/api/generated/model'
import { Thumb } from '@/components/photo'
import { CASCADE_STEP_S, transition, useMotion } from '@/lib/motion'
import { nodeHref } from '@/lib/node-href'
import { cn } from '@/lib/utils'

/** Recuo por nível de profundidade (até 2). */
const INDENT = ['', 'ml-1', 'ml-2']

type Flat = ContentNodeDto & { depth: number }

/** Árvore de conteúdo em lista (em profundidade), com o nível de cada nó. */
function flatten(nodes: ContentNodeDto[], depth = 0): Flat[] {
  return nodes.flatMap((node) => [
    { ...node, depth },
    ...flatten(node.children, depth + 1),
  ])
}

const STATUS_NOTE = {
  no_lugar: undefined,
  fora_do_lugar: undefined,
  emprestado: 'Emprestado',
  fora_de_casa: 'Fora de casa',
} as const

function countLabel(items: number, places: number) {
  const parts = [
    items > 0 && (items === 1 ? '1 item' : `${items} itens`),
    places > 0 && (places === 1 ? '1 lugar' : `${places} lugares`),
  ]
  return `${parts.filter(Boolean).join(' e ')} dentro`
}

/** Conteúdo de algo tirado do lugar: recolhido, abre com miniaturas. */
export function OutOfPlaceContents({
  contents,
}: {
  contents: ContentNodeDto[]
}) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const { reduced, transition: motionTransition } = useMotion()
  const flat = flatten(contents)
  if (flat.length === 0) return null

  const places = flat.filter((node) => node.kind === 'lugar').length
  const label = countLabel(flat.length - places, places)

  return (
    <div className="border-t border-border/60">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-tap w-full items-center justify-between gap-2 rounded-md px-1 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {label}
        <ChevronDown
          aria-hidden
          className={cn(
            'size-5 text-muted-foreground transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={motionTransition(transition.base)}
            className="grid grid-cols-4 gap-2 overflow-hidden sm:grid-cols-5"
          >
            {flat.map((node, index) => (
              <motion.li
                key={node.id}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  ...transition.base,
                  delay: Math.min(index, 8) * CASCADE_STEP_S,
                }}
              >
                <Link
                  to={nodeHref(node)}
                  className={cn(
                    'flex flex-col gap-1 rounded-lg p-0.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                    INDENT[Math.min(node.depth, 2)],
                  )}
                >
                  <Thumb src={node.thumbUrl} alt="" kind={node.kind} />
                  <span className="line-clamp-2 text-xs leading-tight">
                    {node.name}
                  </span>
                  {STATUS_NOTE[node.status] && (
                    <span className="text-xs text-info-soft-foreground">
                      {STATUS_NOTE[node.status]}
                    </span>
                  )}
                </Link>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
