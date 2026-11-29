import { Minus, Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const MAX_QUANTITY = 2147483647

type QuantityFieldProps = {
  value: number | null
  onChange: (value: number | null) => void
  onBlur?: () => void
  invalid?: boolean
  id?: string
}

/** Campo numérico com botões − / + grandes (alvo de toque de 56px). */
export function QuantityField({
  value,
  onChange,
  onBlur,
  invalid,
  id,
}: QuantityFieldProps) {
  const current = value ?? 0

  return (
    <div className="flex items-center gap-3">
      <Button
        type="button"
        variant="outline"
        className="size-14 rounded-xl"
        aria-label="Diminuir quantidade"
        disabled={current <= 0}
        onClick={() => onChange(Math.max(0, current - 1))}
      >
        <Minus className="size-6" aria-hidden />
      </Button>
      <Input
        id={id}
        value={value === null ? '' : String(value)}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, '').slice(0, 10)
          onChange(digits ? Math.min(Number(digits), MAX_QUANTITY) : null)
        }}
        onBlur={onBlur}
        inputMode="numeric"
        pattern="[0-9]*"
        enterKeyHint="done"
        aria-label="Quantidade"
        aria-invalid={invalid}
        className="text-2xl md:text-2xl h-14 flex-1 text-center font-semibold"
      />
      <Button
        type="button"
        variant="outline"
        className="size-14 rounded-xl"
        aria-label="Aumentar quantidade"
        disabled={current >= MAX_QUANTITY}
        onClick={() => onChange(Math.min(MAX_QUANTITY, current + 1))}
      >
        <Plus className="size-6" aria-hidden />
      </Button>
    </div>
  )
}
