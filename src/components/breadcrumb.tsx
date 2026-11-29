import { ChevronRight } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router'

import type { NodeRefDto } from '@/api/generated/model'
import { slideLeft, useMotion } from '@/lib/motion'
import { prefetchNode } from '@/lib/prefetch-node'
import { cn } from '@/lib/utils'

type BreadcrumbProps = {
  /** Da raiz até o nó atual; o último não é clicável. */
  items: NodeRefDto[]
  /** Todos os níveis clicáveis (ex.: caminho de volta de algo fora do lugar). */
  linkLast?: boolean
  className?: string
}

function hrefOf(node: NodeRefDto, index: number) {
  if (index === 0) return '/' // a raiz "Casa" é o início
  return node.kind === 'lugar' ? `/lugar/${node.id}` : `/item/${node.id}`
}

/** A raiz (índice 0) é a tela inicial, que tem a própria consulta. */
function warm(node: NodeRefDto, index: number) {
  if (index > 0) prefetchNode({ id: node.id, kind: node.kind })
}

export function Breadcrumb({ items, linkLast, className }: BreadcrumbProps) {
  const { variants, reduced } = useMotion()
  const scroller = useRef<HTMLElement>(null)

  // Mantém o último nível visível
  useEffect(() => {
    const element = scroller.current
    if (!element) return
    element.scrollTo({
      left: element.scrollWidth,
      behavior: reduced ? 'auto' : 'smooth',
    })
  }, [items.length, reduced])

  return (
    <nav
      ref={scroller}
      aria-label="Caminho"
      className={cn('no-scrollbar overflow-x-auto', className)}
    >
      <ol className="flex w-max items-center gap-1 text-sm">
        <AnimatePresence initial={false}>
          {items.map((node, index) => {
            const last = !linkLast && index === items.length - 1
            return (
              <motion.li
                key={node.id}
                variants={variants(slideLeft)}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex items-center gap-1"
              >
                {index > 0 && (
                  <ChevronRight
                    className="size-4 text-muted-foreground"
                    aria-hidden
                  />
                )}
                {last ? (
                  <span
                    aria-current="page"
                    className="flex min-h-tap items-center px-1 font-medium"
                  >
                    {node.name}
                  </span>
                ) : (
                  <Link
                    to={hrefOf(node, index)}
                    // subir na trilha é sempre "voltar" (mesmo na mesma profundidade)
                    state={{ transition: 'back' }}
                    onPointerEnter={() => warm(node, index)}
                    onPointerDown={() => warm(node, index)}
                    className="flex min-h-tap items-center rounded-md px-1 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {node.name}
                  </Link>
                )}
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ol>
    </nav>
  )
}
