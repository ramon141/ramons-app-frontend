import { Camera, Images } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { usePhotoPicker, type PickedPhoto } from '@/hooks/use-photo-picker'

type PhotoPickerProps = {
  onPick: (photo: PickedPhoto) => void
}

/** Botões "Tirar foto" (câmera direta) e "Galeria", com recorte quadrado. */
export function PhotoPicker({ onPick }: PhotoPickerProps) {
  const { openCamera, openGallery, portal } = usePhotoPicker({ onPick })

  return (
    <div className="flex flex-wrap gap-3">
      <Button type="button" onClick={openCamera}>
        <Camera aria-hidden /> Tirar foto
      </Button>
      <Button type="button" variant="outline" onClick={openGallery}>
        <Images aria-hidden /> Galeria
      </Button>
      {portal}
    </div>
  )
}
