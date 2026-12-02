import { useState } from 'react'
import { Button, Input } from '@heroui/react'
import { Plus } from 'lucide-react'
import { useCreateUserAddressMutation } from '../mutations/useManualSaleMutation'
import type { ManualSaleAddress, NewAddressInput } from '../types'

interface ClientAddressSelectorProps {
  clientId: number
  addresses: ManualSaleAddress[]
  selectedId: number | null
  onSelect: (id: number) => void
}

const inputClassNames = { input: '!text-text', label: '!text-text-muted' }

const EMPTY: NewAddressInput = {
  alias: '',
  provincia: '',
  ciudad: '',
  direccion: '',
  referencia: '',
  telefono: '',
}

export default function ClientAddressSelector({
  clientId,
  addresses,
  selectedId,
  onSelect,
}: ClientAddressSelectorProps) {
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState<NewAddressInput>(EMPTY)
  const createAddress = useCreateUserAddressMutation()

  const setField = (field: keyof NewAddressInput, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }))

  const canSave =
    form.alias.trim() &&
    form.provincia.trim() &&
    form.ciudad.trim() &&
    form.direccion.trim() &&
    form.telefono.trim()

  const handleSave = () => {
    if (!canSave) return
    createAddress.mutate(
      {
        userId: clientId,
        payload: {
          alias: form.alias.trim(),
          provincia: form.provincia.trim(),
          ciudad: form.ciudad.trim(),
          direccion: form.direccion.trim(),
          referencia: form.referencia?.trim() || undefined,
          telefono: form.telefono.trim(),
        },
      },
      {
        onSuccess: (created) => {
          onSelect(created.id)
          setForm(EMPTY)
          setAdding(false)
        },
      },
    )
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-text">
          Dirección de entrega
        </h3>
        <Button
          size="sm"
          variant="bordered"
          startContent={<Plus size={14} />}
          onPress={() => setAdding((v) => !v)}
        >
          Agregar nueva dirección
        </Button>
      </div>

      {addresses.length === 0 && !adding && (
        <p className="text-xs text-text-muted">
          El cliente no tiene direcciones guardadas.
        </p>
      )}

      <div className="flex flex-col gap-2">
        {addresses.map((a) => {
          const active = a.id === selectedId
          return (
            <Button
              key={a.id}
              variant={active ? 'solid' : 'bordered'}
              color={active ? 'warning' : 'default'}
              onPress={() => onSelect(a.id)}
              className="h-auto justify-start whitespace-normal py-2 text-left"
            >
              <span className="flex flex-col items-start">
                <span className="text-sm font-semibold">
                  {a.alias}
                  {a.isDefault ? ' · Predeterminada' : ''}
                </span>
                <span className="text-xs">
                  {a.direccion}, {a.ciudad}, {a.provincia}
                  {a.referencia ? ` (Ref: ${a.referencia})` : ''}
                </span>
              </span>
            </Button>
          )
        })}
      </div>

      {adding && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Alias (Casa, Oficina...)"
            size="sm"
            value={form.alias}
            onValueChange={(v) => setField('alias', v)}
            classNames={inputClassNames}
          />
          <Input
            label="Teléfono"
            size="sm"
            value={form.telefono}
            onValueChange={(v) => setField('telefono', v)}
            classNames={inputClassNames}
          />
          <Input
            label="Provincia"
            size="sm"
            value={form.provincia}
            onValueChange={(v) => setField('provincia', v)}
            classNames={inputClassNames}
          />
          <Input
            label="Ciudad"
            size="sm"
            value={form.ciudad}
            onValueChange={(v) => setField('ciudad', v)}
            classNames={inputClassNames}
          />
          <Input
            label="Dirección"
            size="sm"
            className="sm:col-span-2"
            value={form.direccion}
            onValueChange={(v) => setField('direccion', v)}
            classNames={inputClassNames}
          />
          <Input
            label="Referencia (opcional)"
            size="sm"
            className="sm:col-span-2"
            value={form.referencia ?? ''}
            onValueChange={(v) => setField('referencia', v)}
            classNames={inputClassNames}
          />
          <div className="sm:col-span-2">
            <Button
              color="warning"
              size="sm"
              onPress={handleSave}
              isLoading={createAddress.isPending}
              isDisabled={!canSave}
            >
              Guardar dirección
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
