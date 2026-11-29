import { useEffect } from 'react'
import { Controller } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'

import { PhotoField } from '@/components/photo-field'
import type { PhotoCapture } from '@/components/photo-field'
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
} from './node-form-fields'
import type { NodeFormValues } from './node-form-schema'

export const NODE_FORM_ID = 'node-form'

/** `root`: a raiz só pode ser renomeada. */
export type NodeFormVariant = 'item' | 'place' | 'root'

type NodeFormProps = {
  form: UseFormReturn<NodeFormValues>
  capture: PhotoCapture
  variant: NodeFormVariant
  photoRequired?: boolean
  /** Foto atual (edição). */
  currentPhotoUrl?: string | null
  onUncheckContainer?: () => boolean
  onSubmit: (values: NodeFormValues) => void
}

/** Campos de item/lugar; o foco vai para o nome assim que o form aparece. */
export function NodeForm({
  form,
  capture,
  variant,
  photoRequired = false,
  currentPhotoUrl,
  onUncheckContainer,
  onSubmit,
}: NodeFormProps) {
  useEffect(() => {
    const timer = setTimeout(() => form.setFocus('name'), 350)
    return () => clearTimeout(timer)
  }, [form])

  const busy = capture.status === 'preparing' || capture.uploading

  return (
    <Form {...form}>
      <form
        id={NODE_FORM_ID}
        noValidate
        onSubmit={form.handleSubmit((values) => {
          if (!busy) onSubmit(values)
        })}
        className="space-y-5"
      >
        {variant !== 'root' && (
          <Controller
            control={form.control}
            name="photo"
            render={({ field, fieldState }) => (
              <PhotoField
                {...field}
                capture={capture}
                currentUrl={currentPhotoUrl}
                required={photoRequired}
                error={fieldState.error?.message}
                className="mx-auto"
              />
            )}
          />
        )}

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

        {variant === 'item' && <QuantitySection form={form} />}
        {variant !== 'root' && (
          <>
            <TextSections form={form} withNotes={variant === 'item'} />
            <TagsSection form={form} />
          </>
        )}
        {variant === 'item' && (
          <ContainerSection form={form} onUncheck={onUncheckContainer} />
        )}
      </form>
    </Form>
  )
}
