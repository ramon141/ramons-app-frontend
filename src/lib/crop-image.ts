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
 * Recorta `src` na área (em pixels da imagem) e devolve o Blob já comprimido
 * (lado ≤ 1600 px, WebP/JPEG ~0.8, < 1 MB).
 */
export async function cropImageToBlob(
  src: string,
  area: CropArea,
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
    context.drawImage(
      image,
      area.x,
      area.y,
      area.width,
      area.height,
      0,
      0,
      width,
      height,
    )
    return await encodeCanvas(canvas)
  } finally {
    disposeCanvas(canvas)
  }
}
