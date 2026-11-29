import { Home, MapPin, Plus, Trash2 } from 'lucide-react'
import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { LABEL_COLOR_NAMES, LABEL_COLORS } from '@/lib/label-colors'
import { item, stagger, useMotion } from '@/lib/motion'

/** Página TEMPORÁRIA para conferir os tokens do design system. */

const SWATCHES = [
  ['background', 'bg-background border'],
  ['card', 'bg-card border'],
  ['secondary', 'bg-secondary'],
  ['muted', 'bg-muted'],
  ['border', 'bg-border'],
  ['input', 'bg-input'],
  ['foreground', 'bg-foreground'],
  ['primary', 'bg-primary'],
  ['accent', 'bg-accent'],
  ['ring', 'bg-ring'],
  ['warning', 'bg-warning'],
  ['warning-soft', 'bg-warning-soft'],
  ['info', 'bg-info'],
  ['info-soft', 'bg-info-soft'],
  ['destructive', 'bg-destructive'],
] as const

const RADII = [
  ['sm', 'rounded-sm'],
  ['md', 'rounded-md'],
  ['lg', 'rounded-lg'],
  ['xl (card)', 'rounded-xl'],
  ['2xl (sheet)', 'rounded-2xl'],
] as const

const SHADOWS = [
  ['xs', 'shadow-xs'],
  ['sm', 'shadow-sm'],
  ['md', 'shadow-md'],
  ['lg', 'shadow-lg'],
] as const

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export default function DesignPage() {
  const motionPref = useMotion()

  return (
    <main className="py-safe-6 mx-auto max-w-app space-y-section px-page pb-safe-12">
      <header className="space-y-1 rounded-2xl bg-gradient-primary p-5 text-primary-foreground shadow-md">
        <h1 className="text-xl font-semibold">Design system</h1>
        <p className="text-sm opacity-90">
          Página temporária · tokens do Ramon&apos;s App
        </p>
      </header>

      <Section title="Cores">
        <div className="grid grid-cols-3 gap-3">
          {SWATCHES.map(([name, cls]) => (
            <div key={name} className="space-y-1">
              <div className={`h-12 rounded-md ${cls}`} />
              <p className="text-xs text-muted-foreground">{name}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Etiquetas">
        <div className="flex flex-wrap gap-2">
          {LABEL_COLOR_NAMES.map((name) => (
            <span
              key={name}
              className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium ${LABEL_COLORS[name].soft}`}
            >
              <span
                className={`size-2 rounded-full ${LABEL_COLORS[name].dot}`}
              />
              {name}
            </span>
          ))}
        </div>
      </Section>

      <Section title="Tipografia (Inter)">
        <div className="space-y-2 rounded-xl bg-card p-4 shadow-sm">
          <p className="text-xl font-semibold">Título de página · xl</p>
          <p className="text-lg font-semibold">Título de seção · lg</p>
          <p className="text-base">Corpo do texto · base</p>
          <p className="text-sm text-muted-foreground">Texto secundário · sm</p>
          <p className="text-xs text-muted-foreground">Legenda · xs</p>
        </div>
      </Section>

      <Section title="Botões">
        <div className="flex flex-wrap gap-2">
          <Button>Principal</Button>
          <Button variant="secondary">Secundário</Button>
          <Button variant="outline">Contorno</Button>
          <Button variant="ghost">Fantasma</Button>
          <Button variant="link">Link</Button>
          <Button variant="destructive">
            <Trash2 /> Excluir
          </Button>
          <Button disabled>Desativado</Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="xs">xs</Button>
          <Button size="sm">sm</Button>
          <Button>padrão</Button>
          <Button size="lg">
            <Plus /> grande
          </Button>
          <Button size="icon" aria-label="Início">
            <Home />
          </Button>
        </div>
        <Input placeholder="Campo de texto" />
      </Section>

      <Section title="Status">
        <div className="flex flex-wrap gap-2">
          <Badge>
            <MapPin /> No lugar
          </Badge>
          <Badge variant="warning">Fora do lugar</Badge>
          <Badge variant="info">Emprestado</Badge>
          <Badge variant="destructive">Excluir</Badge>
          <Badge variant="secondary">Neutro</Badge>
          <Badge variant="outline">Contorno</Badge>
        </div>
      </Section>

      <Section title="Skeleton">
        <div className="flex items-center gap-3 rounded-xl bg-card p-4 shadow-sm">
          <Skeleton className="size-14 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      </Section>

      <Section title="Raios e sombras">
        <div className="flex flex-wrap gap-3">
          {RADII.map(([name, cls]) => (
            <div
              key={name}
              className={`flex size-16 items-center justify-center bg-accent text-center text-xs text-accent-foreground ${cls}`}
            >
              {name}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 rounded-xl bg-muted p-4">
          {SHADOWS.map(([name, cls]) => (
            <div
              key={name}
              className={`flex size-16 items-center justify-center rounded-xl bg-card text-xs ${cls}`}
            >
              {name}
            </div>
          ))}
        </div>
        <div className="h-12 rounded-xl bg-gradient-soft" />
      </Section>

      <Section title="Movimento">
        <motion.button
          type="button"
          whileTap={motionPref.tap}
          onClick={() => toast.success('Toque registrado')}
          className="h-tap rounded-lg bg-primary px-4 text-primary-foreground"
        >
          Toque para encolher (reduzido: {motionPref.reduced ? 'sim' : 'não'})
        </motion.button>
        <motion.ul
          className="space-y-2"
          variants={stagger}
          initial="hidden"
          animate="visible"
        >
          {['Ferramentas', 'Cozinha', 'Quarto'].map((name) => (
            <motion.li
              key={name}
              variants={motionPref.variants(item)}
              className="rounded-xl bg-card p-4 shadow-sm"
            >
              {name}
            </motion.li>
          ))}
        </motion.ul>
      </Section>
    </main>
  )
}
