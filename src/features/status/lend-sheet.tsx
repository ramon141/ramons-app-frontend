import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, PackageOpen, Plane } from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'

import type { NodeDtoStatus } from '@/api/generated/model'
import { BottomSheet } from '@/components/bottom-sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import dayjs from '@/lib/dayjs'
import { cn } from '@/lib/utils'

import {
  DATE_FORMAT,
  lendDefaults,
  lendFormSchema,
  sinceFromDate,
} from './lend-schema'
import type { LendFormValues } from './lend-schema'
import { useStatusActions } from './use-status-actions'
import type { StatusTarget } from './use-status-actions'

const FORM_ID = 'lend-form'

const TYPES = [
  { value: 'emprestado', label: 'Emprestado', icon: PackageOpen },
  { value: 'fora_de_casa', label: 'Fora de casa', icon: Plane },
] as const

type LendSheetProps = {
  node: StatusTarget & { status: NodeDtoStatus }
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Emprestado / fora de casa: tipo, com quem ou onde (obrigatório) e data de saída. */
export function LendSheet({ node, open, onOpenChange }: LendSheetProps) {
  const { lend, lending } = useStatusActions()
  const form = useForm<LendFormValues>({
    resolver: zodResolver(lendFormSchema),
    defaultValues: lendDefaults(),
  })
  const { reset } = form
  const { errors } = form.formState

  // Cada abertura recomeça do padrão (hoje, emprestado).
  useEffect(() => {
    if (open) reset(lendDefaults())
  }, [open, reset])

  async function submit(values: LendFormValues) {
    const done = await lend(node, {
      type: values.type,
      note: values.note.trim(),
      since: sinceFromDate(values.date),
    })
    if (done) onOpenChange(false)
  }

  const type = useWatch({ control: form.control, name: 'type' })

  return (
    <BottomSheet
      open={open}
      onOpenChange={(next) => !lending && onOpenChange(next)}
      title="Emprestar ou levar para fora"
      size="full"
      description={`“${node.name}”`}
      footer={
        <>
          <Button type="submit" form={FORM_ID} size="lg" disabled={lending}>
            {lending && <Loader2 className="animate-spin" aria-hidden />}
            {lending ? 'Salvando…' : 'Confirmar'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="lg"
            disabled={lending}
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
        </>
      }
    >
      <form
        id={FORM_ID}
        noValidate
        onSubmit={form.handleSubmit(submit)}
        className="space-y-4"
      >
        {node.status === 'fora_do_lugar' && (
          <p className="rounded-xl bg-warning-soft p-3 text-sm text-warning-soft-foreground">
            Este item está fora do lugar. Ao marcar como{' '}
            {type === 'emprestado' ? 'emprestado' : 'fora de casa'}, ele deixa
            de contar como “fora do lugar”.
          </p>
        )}

        <Controller
          control={form.control}
          name="type"
          render={({ field }) => (
            <div
              role="radiogroup"
              aria-label="Tipo"
              className="grid grid-cols-2 gap-2"
            >
              {TYPES.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={field.value === value}
                  onClick={() => field.onChange(value)}
                  className={cn(
                    'flex h-14 items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors',
                    field.value === value
                      ? 'border-info bg-info-soft text-info-soft-foreground'
                      : 'bg-background',
                  )}
                >
                  <Icon className="size-5" aria-hidden /> {label}
                </button>
              ))}
            </div>
          )}
        />

        <div className="space-y-1.5">
          <Label htmlFor="lend-note">
            {type === 'emprestado' ? 'Com quem está? *' : 'Onde está? *'}
          </Label>
          <Input
            id="lend-note"
            {...form.register('note')}
            autoComplete="off"
            autoFocus
            maxLength={500}
            aria-invalid={!!errors.note}
            placeholder={
              type === 'emprestado' ? 'Ex.: João' : 'Ex.: casa da praia'
            }
          />
          {errors.note && (
            <p role="alert" className="text-sm text-destructive">
              {errors.note.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="lend-date">Data de saída</Label>
          <Input
            id="lend-date"
            type="date"
            {...form.register('date')}
            max={dayjs().format(DATE_FORMAT)}
            aria-invalid={!!errors.date}
          />
          {errors.date && (
            <p role="alert" className="text-sm text-destructive">
              {errors.date.message}
            </p>
          )}
        </div>
      </form>
    </BottomSheet>
  )
}
