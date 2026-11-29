import { Controller } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'

import { QuantityField } from '@/components/quantity-field'
import { TagSelector } from '@/components/tag-selector'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

import type { NodeFormValues } from './node-form-schema'

type Form = UseFormReturn<NodeFormValues>

/** Quantidade: switch + campo numérico obrigatório quando ligado. */
export function QuantitySection({ form }: { form: Form }) {
  const hasQuantity = form.watch('hasQuantity')

  return (
    <div className="space-y-3">
      <Controller
        control={form.control}
        name="hasQuantity"
        render={({ field }) => (
          <div className="flex min-h-tap items-center justify-between gap-3">
            <Label htmlFor="has-quantity">Tem quantidade?</Label>
            <Switch
              id="has-quantity"
              checked={field.value}
              onCheckedChange={(checked) => {
                field.onChange(checked)
                if (checked && form.getValues('quantity') === null) {
                  form.setValue('quantity', 1)
                }
                if (!checked) form.clearErrors('quantity')
              }}
            />
          </div>
        )}
      />
      {hasQuantity && (
        <FormField
          control={form.control}
          name="quantity"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormControl>
                <QuantityField
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  invalid={!!fieldState.error}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
    </div>
  )
}

/** Switch "Guarda coisas" com a explicação curta. */
export function ContainerSection({
  form,
  onUncheck,
}: {
  form: Form
  /** Devolve `true` se tratou o desmarcar (ex.: perguntou o que fazer com o conteúdo) e o switch deve continuar ligado. */
  onUncheck?: () => boolean
}) {
  return (
    <Controller
      control={form.control}
      name="isContainer"
      render={({ field }) => (
        <div className="flex items-start justify-between gap-3 rounded-xl bg-muted/50 p-3">
          <div className="space-y-1">
            <Label htmlFor="is-container">Guarda coisas</Label>
            <p className="text-sm text-muted-foreground">
              Ligue se este item tem coisas dentro, como uma caixa ou uma
              mochila. Você poderá cadastrar outros itens nele.
            </p>
          </div>
          <Switch
            id="is-container"
            checked={field.value}
            onCheckedChange={(checked) => {
              if (!checked && onUncheck?.()) return
              field.onChange(checked)
            }}
          />
        </div>
      )}
    />
  )
}

export function TextSections({
  form,
  withNotes = true,
}: {
  form: Form
  withNotes?: boolean
}) {
  return (
    <>
      <FormField
        control={form.control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Descrição</FormLabel>
            <FormControl>
              <Textarea {...field} rows={2} className="text-base" />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      {withNotes && (
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Observações</FormLabel>
              <FormControl>
                <Textarea {...field} rows={2} className="text-base" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
    </>
  )
}

export function TagsSection({ form }: { form: Form }) {
  return (
    <FormField
      control={form.control}
      name="tags"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Etiquetas</FormLabel>
          <TagSelector value={field.value} onChange={field.onChange} />
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
