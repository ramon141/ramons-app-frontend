import { encodeCanvas } from '@/lib/encode-image'

export type CropArea = { x: number; y: number; width: number; height: number }

/** Lado máximo da foto enviada (px). */
const MAX_SIDE = 1600

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Não foi possível ler a imagem.'))
    image.src = src
  })
}

/** Libera a memória do bitmap do canvas (importante no celular). */
export function disposeCanvas(canvas: HTMLCanvasElement) {
  canvas.width = 0
  canvas.height = 0
}

/**
 * Recorta `src` na área e devolve o Blob já comprimido (lado ≤ 1600 px,
 * WebP/JPEG ~0.8, < 1 MB). `rotation` é em graus, no sentido horário; a área é
 * em pixels da caixa que envolve a imagem já girada.
 */
export async function cropImageToBlob(
  src: string,
  area: CropArea,
  rotation = 0,
): Promise<Blob> {
  const image = await loadImage(src)
  const scale = Math.min(1, MAX_SIDE / Math.max(area.width, area.height))
  const width = Math.max(1, Math.round(area.width * scale))
  const height = Math.max(1, Math.round(area.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas indisponível.')

  try {
    const radians = (rotation * Math.PI) / 180
    const sin = Math.abs(Math.sin(radians))
    const cos = Math.abs(Math.cos(radians))
    const rotatedWidth = image.naturalWidth * cos + image.naturalHeight * sin
    const rotatedHeight = image.naturalWidth * sin + image.naturalHeight * cos

    context.scale(width / area.width, height / area.height)
    context.translate(rotatedWidth / 2 - area.x, rotatedHeight / 2 - area.y)
    context.rotate(radians)
    context.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2)
    return await encodeCanvas(canvas)
  } finally {
    disposeCanvas(canvas)
  }
}
