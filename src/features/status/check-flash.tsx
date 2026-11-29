import { Check } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'

import type { NodeDtoStatus } from '@/api/generated/model'
import { useMotion } from '@/lib/motion'

const FLASH_S = 1.1

/**
 * Check verde que "pula" e some sobre a foto quando o item volta ao lugar
 * (guardei / voltou). Posicione dentro de um contêiner `relative`.
 */
export function CheckFlash({ status }: { status: NodeDtoStatus }) {
  const { reduced } = useMotion()
  const [previous, setPrevious] = useState(status)
  // Muda a cada volta ao lugar: remonta o elemento e repete a animação.
  const [flash, setFlash] = useState(0)

  if (previous !== status) {
    setPrevious(status)
    if (status === 'no_lugar') setFlash((value) => value + 1)
  }

  if (flash === 0) return null

  return (
    <motion.div
      key={flash}
      role="status"
      aria-label="Guardado"
      initial={{ opacity: 0, scale: reduced ? 1 : 0.4 }}
      animate={{
        opacity: [0, 1, 1, 0],
        scale: reduced ? 1 : [0.4, 1.1, 1, 1.15],
      }}
      transition={{ duration: FLASH_S, times: [0, 0.25, 0.7, 1] }}
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      <span className="flex size-24 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
        <Check className="size-14" strokeWidth={3} aria-hidden />
      </span>
    </motion.div>
  )
}
