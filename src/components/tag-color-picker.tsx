import { Check } from 'lucide-react'

import { LABEL_COLOR_NAMES, labelColorClasses } from '@/lib/label-colors'
import type { LabelColor } from '@/lib/label-colors'
import { cn } from '@/lib/utils'

type TagColorPickerProps = {
  value: LabelColor
  onChange: (color: LabelColor) => void
}

/** Paleta fixa de etiquetas: bolinhas de 44px de alvo de toque. */
export function TagColorPicker({ value, onChange }: TagColorPickerProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Cor da etiqueta"
      className="flex flex-wrap"
    >
      {LABEL_COLOR_NAMES.map((color) => (
        <button
          key={color}
          type="button"
          role="radio"
          aria-checked={value === color}
          aria-label={color}
          onClick={() => onChange(color)}
          className="flex size-11 items-center justify-center"
        >
          <span
            className={cn(
              'flex size-8 items-center justify-center rounded-full text-primary-foreground transition-transform',
              labelColorClasses(color).dot,
              value === color &&
                'scale-110 ring-2 ring-foreground ring-offset-2 ring-offset-background',
            )}
          >
            {value === color && <Check className="size-4" aria-hidden />}
          </span>
        </button>
      ))}
    </div>
  )
}
