export type CropArea = { x: number; y: number; width: number; height: number }

/** Lado máximo da imagem gerada (px); a compressão final vem no passo de upload. */
const MAX_SIDE = 2048

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Não foi possível ler a imagem.'))
    image.src = src
  })
}

/** Recorta `src` na área (em pixels da imagem original) e devolve um Blob JPEG. */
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

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error('Falha ao gerar a imagem.')),
      'image/jpeg',
      0.92,
    )
  })
}
