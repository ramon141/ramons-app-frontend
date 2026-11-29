/** Alvo de tamanho do arquivo enviado (bytes). */
const MAX_BYTES = 1024 * 1024
const QUALITIES = [0.8, 0.7, 0.6, 0.5, 0.4]

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, type, quality),
  )
}

/**
 * Codifica o canvas em WebP (ou JPEG, se o navegador não gerar WebP) com
 * qualidade ~0.8, baixando a qualidade até ficar abaixo de 1 MB.
 */
export async function encodeCanvas(canvas: HTMLCanvasElement): Promise<Blob> {
  const first = await toBlob(canvas, 'image/webp', QUALITIES[0])
  const type = first?.type === 'image/webp' ? 'image/webp' : 'image/jpeg'

  let best = type === 'image/webp' ? first : null
  for (const quality of QUALITIES) {
    if (best && best.size <= MAX_BYTES) return best
    best = await toBlob(canvas, type, quality)
  }
  if (!best) throw new Error('Falha ao gerar a imagem.')
  return best
}
