import { disposeCanvas, loadImage } from '@/lib/crop-image'

const SIZE = 128
const QUALITY = 0.7

/**
 * Miniatura quadrada (128 px, poucos KB) de uma imagem por object URL, para
 * listas: permite soltar a foto grande da memória. Devolve outro object URL
 * (quem recebe deve revogar).
 */
export async function makeTinyThumbnail(source: string): Promise<string> {
  const image = await loadImage(source)
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas indisponível.')
  const side = Math.min(image.naturalWidth, image.naturalHeight)
  context.drawImage(
    image,
    (image.naturalWidth - side) / 2,
    (image.naturalHeight - side) / 2,
    side,
    side,
    0,
    0,
    SIZE,
    SIZE,
  )
  image.src = ''
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', QUALITY),
  )
  disposeCanvas(canvas)
  if (!blob) throw new Error('Falha ao gerar a miniatura.')
  return URL.createObjectURL(blob)
}
