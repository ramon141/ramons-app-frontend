/**
 * Cores de etiqueta (nomes usados pelo backend) → classes Tailwind.
 * As classes ficam escritas por extenso para o Tailwind enxergá-las.
 * Os valores vêm dos tokens --color-tag-* em src/index.css.
 */
export const LABEL_COLORS = {
  verde: {
    soft: 'bg-tag-verde-soft text-tag-verde-foreground',
    dot: 'bg-tag-verde',
  },
  azul: {
    soft: 'bg-tag-azul-soft text-tag-azul-foreground',
    dot: 'bg-tag-azul',
  },
  ambar: {
    soft: 'bg-tag-ambar-soft text-tag-ambar-foreground',
    dot: 'bg-tag-ambar',
  },
  vermelho: {
    soft: 'bg-tag-vermelho-soft text-tag-vermelho-foreground',
    dot: 'bg-tag-vermelho',
  },
  roxo: {
    soft: 'bg-tag-roxo-soft text-tag-roxo-foreground',
    dot: 'bg-tag-roxo',
  },
  rosa: {
    soft: 'bg-tag-rosa-soft text-tag-rosa-foreground',
    dot: 'bg-tag-rosa',
  },
  ciano: {
    soft: 'bg-tag-ciano-soft text-tag-ciano-foreground',
    dot: 'bg-tag-ciano',
  },
  cinza: {
    soft: 'bg-tag-cinza-soft text-tag-cinza-foreground',
    dot: 'bg-tag-cinza',
  },
} as const

export type LabelColor = keyof typeof LABEL_COLORS

export const LABEL_COLOR_NAMES = Object.keys(LABEL_COLORS) as LabelColor[]

/** Classes de uma etiqueta; cai em "cinza" se o backend mandar uma cor desconhecida. */
export function labelColorClasses(color: string) {
  return LABEL_COLORS[color as LabelColor] ?? LABEL_COLORS.cinza
}
