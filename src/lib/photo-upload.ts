import { uploadPhoto } from '@/api/generated/photos/photos'
import type { StoredPhotoDto } from '@/api/generated/model'
import { ApiError } from '@/api/client'

const FRIENDLY_BY_STATUS: Record<number, string> = {
  413: 'A foto é grande demais. Tente recortar de novo ou escolher outra.',
  415: 'Esse formato de imagem não é aceito. Use JPEG, PNG ou WebP.',
}

/** Mensagem em português para qualquer falha de envio. */
export function getUploadErrorMessage(error: Error): string {
  if (error instanceof ApiError) {
    return FRIENDLY_BY_STATUS[error.status] ?? error.message
  }
  return 'Não foi possível enviar a foto. Tente novamente.'
}

/** Envia o blob (multipart, campo `file`) com a função gerada pelo Orval. */
export async function uploadPhotoBlob(
  blob: Blob,
  signal: AbortSignal,
): Promise<StoredPhotoDto> {
  const file = new File(
    [blob],
    `foto.${blob.type === 'image/webp' ? 'webp' : 'jpg'}`,
    {
      type: blob.type,
    },
  )
  const response = await uploadPhoto({ file }, { signal })
  if (response.status !== 200) {
    throw new ApiError({
      status: response.status,
      message: response.data.error.message,
    })
  }
  return response.data
}
