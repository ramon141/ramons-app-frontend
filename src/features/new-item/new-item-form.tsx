import { Loader2 } from 'lucide-react'
import { useEffect } from 'react'
import { Controller } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'

import { PhotoField } from '@/components/photo-field'
import type { PhotoCapture } from '@/components/photo-field'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'

import {
  ContainerSection,
  QuantitySection,
  TagsSection,
  TextSections,
} from './new-item-fields'
import type { NewItemFormValues } from './new-item-schema'

export const NEW_ITEM_FORM_ID = 'new-item-form'

type NewItemFormProps = {
  form: UseFormReturn<NewItemFormValues>
  capture: PhotoCapture
  onSubmit: (values: NewItemFormValues) => void
}

/** Campos do novo item; o foco vai para o nome assim que o form aparece. */
export function NewItemForm({ form, capture, onSubmit }: NewItemFormProps) {
  useEffect(() => {
    const timer = setTimeout(() => form.setFocus('name'), 350)
    return () => clearTimeout(timer)
  }, [form])

  const busy = capture.status === 'preparing' || capture.uploading

  return (
    <Form {...form}>
      <form
        id={NEW_ITEM_FORM_ID}
        noValidate
        onSubmit={form.handleSubmit((values) => {
          if (!busy) onSubmit(values)
        })}
        className="space-y-5"
      >
        <Controller
          control={form.control}
          name="photo"
          render={({ field, fieldState }) => (
            <PhotoField
              {...field}
              capture={capture}
              required
              error={fieldState.error?.message}
              className="mx-auto"
            />
          )}
        />

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome *</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  autoComplete="off"
                  enterKeyHint="done"
                  className="text-base"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <QuantitySection form={form} />
        <TextSections form={form} />
        <TagsSection form={form} />
        <ContainerSection form={form} />
      </form>
    </Form>
  )
}

type SubmitButtonProps = { pending: boolean; busy: boolean }

export function NewItemSubmitButton({ pending, busy }: SubmitButtonProps) {
  return (
    <Button
      type="submit"
      form={NEW_ITEM_FORM_ID}
      size="lg"
      disabled={pending || busy}
    >
      {pending ? (
        <>
          <Loader2 className="animate-spin" aria-hidden /> Salvando…
        </>
      ) : busy ? (
        'Enviando a foto…'
      ) : (
        'Salvar item'
      )}
    </Button>
  )
}
