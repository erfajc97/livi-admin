import { Checkbox, Input, Select, SelectItem } from '@heroui/react'
import type {
  ManualSaleAddress,
  ManualSaleRecipientForm,
} from '../types'

interface RecipientSectionProps {
  /** true = "Lo recibe el mismo cliente" (comportamiento de siempre). */
  sameAsCustomer: boolean
  onSameChange: (same: boolean) => void
  recipient: ManualSaleRecipientForm
  onChange: (field: keyof ManualSaleRecipientForm, value: string) => void
  /** Con guía de Servientrega la dirección completa es obligatoria. */
  requiresAddress: boolean
  /** Direcciones guardadas del cliente registrado (para precargar el bloque). */
  savedAddresses: ManualSaleAddress[]
  onPickSaved: (address: ManualSaleAddress) => void
  /** Solo con cliente registrado se puede guardar la dirección en su cuenta. */
  canSaveToCustomer: boolean
  saveToCustomer: boolean
  onSaveToCustomerChange: (v: boolean) => void
}

const inputClassNames = { input: '!text-text', label: '!text-text-muted' }

export default function RecipientSection({
  sameAsCustomer,
  onSameChange,
  recipient,
  onChange,
  requiresAddress,
  savedAddresses,
  onPickSaved,
  canSaveToCustomer,
  saveToCustomer,
  onSaveToCustomerChange,
}: RecipientSectionProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5">
      <Checkbox
        isSelected={sameAsCustomer}
        onValueChange={onSameChange}
        classNames={{ label: 'text-sm font-medium text-text' }}
      >
        Lo recibe el mismo cliente
      </Checkbox>

      {!sameAsCustomer && (
        <div className="flex flex-col gap-3">
          <h3 className="text-base font-semibold text-text">
            Datos de quien recibe
          </h3>
          <p className="-mt-2 text-xs text-text-muted">
            {requiresAddress
              ? 'La guía de Servientrega saldrá a nombre de esta persona. Quien compra sigue siendo el cliente de arriba.'
              : 'Con retiro o entrega personal solo se pide el nombre y el teléfono de quien retira.'}
          </p>

          {savedAddresses.length > 0 && requiresAddress && (
            <Select
              label="Usar una dirección guardada del cliente"
              size="sm"
              items={savedAddresses}
              onSelectionChange={(keys) => {
                const id = Array.from(keys)[0]
                const found = savedAddresses.find(
                  (a) => String(a.id) === String(id),
                )
                if (found) onPickSaved(found)
              }}
              classNames={{
                label: '!text-text-muted',
                value: '!text-text',
                trigger: 'bg-background border-border',
              }}
            >
              {(a) => (
                <SelectItem
                  key={String(a.id)}
                  textValue={`${a.alias} · ${a.ciudad}`}
                >
                  {a.alias} · {a.ciudad} · {a.direccion}
                </SelectItem>
              )}
            </Select>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Nombre"
              isRequired
              value={recipient.firstName}
              onValueChange={(v) => onChange('firstName', v)}
              classNames={inputClassNames}
              size="sm"
            />
            <Input
              label="Apellido"
              isRequired
              value={recipient.lastName}
              onValueChange={(v) => onChange('lastName', v)}
              classNames={inputClassNames}
              size="sm"
            />
            <Input
              label="Teléfono"
              isRequired
              value={recipient.phone}
              onValueChange={(v) => onChange('phone', v)}
              classNames={inputClassNames}
              size="sm"
            />
            <Input
              label="Cédula (opcional)"
              value={recipient.cedula}
              onValueChange={(v) => onChange('cedula', v)}
              classNames={inputClassNames}
              size="sm"
            />
            {requiresAddress && (
              <>
                <Input
                  label="Provincia"
                  isRequired
                  value={recipient.province}
                  onValueChange={(v) => onChange('province', v)}
                  classNames={inputClassNames}
                  size="sm"
                />
                <Input
                  label="Ciudad"
                  isRequired
                  value={recipient.city}
                  onValueChange={(v) => onChange('city', v)}
                  classNames={inputClassNames}
                  size="sm"
                />
                <Input
                  label="Dirección"
                  isRequired
                  value={recipient.address}
                  onValueChange={(v) => onChange('address', v)}
                  classNames={inputClassNames}
                  size="sm"
                />
                <Input
                  label="Referencia"
                  isRequired
                  value={recipient.reference}
                  onValueChange={(v) => onChange('reference', v)}
                  classNames={inputClassNames}
                  size="sm"
                />
              </>
            )}
          </div>

          {canSaveToCustomer && requiresAddress && (
            <Checkbox
              isSelected={saveToCustomer}
              onValueChange={onSaveToCustomerChange}
              classNames={{ label: 'text-sm text-text' }}
            >
              Guardar esta dirección en la cuenta del cliente
            </Checkbox>
          )}
        </div>
      )}
    </div>
  )
}
