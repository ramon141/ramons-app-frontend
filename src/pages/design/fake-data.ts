import type { NodeCardData } from '@/components/node-card'

const NO_INHERITANCE = {
  status: 'no_lugar',
  inherited: false,
  ancestor: null,
} as const

/** Miniatura SVG embutida (sem rede) para ver o fade de carregamento. */
export const SAMPLE_THUMB =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#cfe9d9"/><circle cx="5" cy="5" r="2.5" fill="#4aa571"/></svg>',
  )

const daysAgo = (days: number) =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

const base = {
  hasQuantity: false,
  quantity: null,
  isContainer: false,
  statusSince: null,
  thumbUrl: null,
  tags: [],
  childrenCount: 0,
  effectiveStatus: NO_INHERITANCE,
} satisfies Omit<NodeCardData, 'id' | 'kind' | 'name' | 'status'>

export const FAKE_NODES: NodeCardData[] = [
  {
    ...base,
    id: 101,
    kind: 'lugar',
    name: 'Garagem',
    status: 'no_lugar',
    isContainer: true,
    childrenCount: 12,
    thumbUrl: SAMPLE_THUMB,
    tags: [{ id: 1, name: 'Casa', color: 'verde' }],
  },
  {
    ...base,
    id: 102,
    kind: 'lugar',
    name: 'Armário da cozinha',
    status: 'no_lugar',
    isContainer: true,
    childrenCount: 1,
  },
  {
    ...base,
    id: 103,
    kind: 'item',
    name: 'Furadeira',
    status: 'fora_do_lugar',
    statusSince: daysAgo(2),
    thumbUrl: SAMPLE_THUMB,
    tags: [
      { id: 2, name: 'Ferramentas', color: 'ambar' },
      { id: 3, name: 'Elétrica', color: 'azul' },
      { id: 4, name: 'Obra', color: 'roxo' },
    ],
  },
  {
    ...base,
    id: 104,
    kind: 'item',
    name: 'Parafusos sortidos com um nome bem comprido para quebrar linha',
    status: 'fora_do_lugar',
    statusSince: daysAgo(10),
    hasQuantity: true,
    quantity: 48,
  },
  {
    ...base,
    id: 105,
    kind: 'item',
    name: 'Estojo',
    status: 'emprestado',
    statusSince: daysAgo(3),
    isContainer: true,
    childrenCount: 4,
  },
  {
    ...base,
    id: 106,
    kind: 'item',
    name: 'Mala de viagem',
    status: 'fora_de_casa',
    statusSince: daysAgo(1),
  },
  {
    ...base,
    id: 107,
    kind: 'item',
    name: 'Caneta azul',
    status: 'no_lugar',
    effectiveStatus: {
      status: 'fora_do_lugar',
      inherited: true,
      ancestor: { id: 105, name: 'Estojo', kind: 'item' },
    },
    tags: [{ id: 5, name: 'Papelaria', color: 'rosa' }],
  },
  {
    ...base,
    id: 108,
    kind: 'item',
    name: 'Cabo USB-C',
    status: 'no_lugar',
    thumbUrl: SAMPLE_THUMB,
    hasQuantity: true,
    quantity: 3,
  },
]

export const FAKE_PATH = [
  { id: 1, name: 'Casa', kind: 'lugar' },
  { id: 101, name: 'Garagem', kind: 'lugar' },
  { id: 201, name: 'Prateleira de cima', kind: 'lugar' },
  { id: 105, name: 'Estojo', kind: 'item' },
] as const
