import { Input, Textarea } from '@heroui/react'
import type { ProductFormData } from '../types'

interface FormSectionGeneralProps {
  formData: ProductFormData
  updateField: <K extends keyof ProductFormData>(
    key: K,
    value: ProductFormData[K],
  ) => void
}

export default function FormSectionGeneral({
  formData,
  updateField,
}: FormSectionGeneralProps) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <h3 className="mb-4 text-lg font-semibold text-text">
        Información General
      </h3>
      <div className="flex flex-col gap-4">
        <Input
          label="Nombre del producto"
          placeholder="Ej: Olivia Maxi Tote"
          value={formData.name}
          onValueChange={(v) => updateField('name', v)}
          classNames={{
            label: '!text-text',
            input: '!text-text',
            inputWrapper: 'bg-background border-border',
          }}
          isRequired
        />
        <Input
          label="Etiqueta de la tarjeta (opcional)"
          placeholder='Ej: Navidad, Nuevo'
          description="Aparece arriba a la izquierda de la tarjeta en la tienda. Déjala vacía si no aplica."
          maxLength={40}
          value={formData.label}
          onValueChange={(v) => updateField('label', v)}
          classNames={{
            label: '!text-text',
            input: '!text-text',
            inputWrapper: 'bg-background border-border',
          }}
        />
        <Textarea
          label="Descripción"
          placeholder="Descripción detallada del producto..."
          value={formData.description}
          onValueChange={(v) => updateField('description', v)}
          classNames={{
            label: '!text-text',
            input: '!text-text',
            inputWrapper: 'bg-background border-border',
          }}
          minRows={4}
        />
      </div>
    </div>
  )
}
