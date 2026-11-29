import { disposeCanvas, loadImage } from '@/lib/crop-image'

/** Lado máximo da imagem de trabalho do editor (poupa memória do celular). */
const WORK_SIDE = 2400

export class PhotoFileError extends Error {}

function isHeic(file: File) {
  return /image\/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name)
}

/**
 * Decodifica o arquivo (o navegador aplica a orientação EXIF) e redesenha num
 * canvas reduzido: o resultado já está "em pé", sem EXIF, e leve para o editor.
 */
export async function normalizePhoto(file: File): Promise<Blob> {
  if (file.type && !file.type.startsWith('image/') && !isHeic(file)) {
    throw new PhotoFileError('Escolha um arquivo de imagem.')
  }

  const url = URL.createObjectURL(file)
  try {
    let image: HTMLImageElement
    try {
      image = await loadImage(url)
    } catch {
      throw new PhotoFileError(
        isHeic(file)
          ? 'Este navegador não abre fotos HEIC. Tire a foto em JPEG (Ajustes da câmera → Mais compatível) ou escolha outra imagem.'
          : 'Não foi possível abrir esta imagem. Tente outra foto.',
      )
    }

    const scale = Math.min(
      1,
      WORK_SIDE / Math.max(image.naturalWidth, image.naturalHeight),
    )
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.naturalWidth * scale)
    canvas.height = Math.round(image.naturalHeight * scale)
    const context = canvas.getContext('2d')
    if (!context) throw new PhotoFileError('Canvas indisponível.')

    try {
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', 0.92),
      )
      if (!blob) throw new PhotoFileError('Falha ao preparar a imagem.')
      return blob
    } finally {
      disposeCanvas(canvas)
    }
  } finally {
    URL.revokeObjectURL(url)
  }
}
