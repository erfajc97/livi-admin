import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Switch,
  Select,
  SelectItem,
} from '@heroui/react'
import { useState, useEffect } from 'react'
import type {
  LandingSection,
  CreateLandingSectionDto,
  UpdateLandingSectionDto,
  SectionPlacement,
  SectionType,
  SectionItem,
} from '../types'
import { SECTION_TYPE_LABELS } from '../types'
import { landingSectionsService } from '../services/landingSectionsService'

interface SectionFormModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  section: LandingSection | null
  onSubmit: (
    dto: CreateLandingSectionDto | UpdateLandingSectionDto,
  ) => Promise<void>
  isSubmitting: boolean
  /** true cuando ya hay 2 secciones de home: solo se pueden crear de carrito. */
  homeFull?: boolean
}

export function SectionFormModal({
  isOpen,
  onOpenChange,
  section,
  onSubmit,
  isSubmitting,
  homeFull = false,
}: SectionFormModalProps) {
  const [title, setTitle] = useState('')
  const [order, setOrder] = useState('1')
  const [placement, setPlacement] = useState<SectionPlacement>('home')
  const [isActive, setIsActive] = useState(true)
  const [type, setType] = useState<SectionType>('products')
  const [body, setBody] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [items, setItems] = useState<SectionItem[]>([])
  const [uploading, setUploading] = useState(false)

  const upload = async (file: File | undefined, apply: (url: string) => void) => {
    if (!file) return
    setUploading(true)
    try {
      apply(await landingSectionsService.uploadImage(file))
    } catch {
      alert('No se pudo subir la imagen (JPG, PNG o WebP de hasta 8 MB).')
    } finally {
      setUploading(false)
    }
  }
  const patchItem = (i: number, patch: Partial<SectionItem>) =>
    setItems((list) => list.map((it, idx) => (idx === i ? { ...it, ...patch } : it)))

  // Home bloqueado solo al crear una sección nueva (al editar se respeta la actual).
  const homeDisabled = homeFull && !section

  useEffect(() => {
    if (section) {
      setTitle(section.title)
      setOrder(String(section.order))
      setPlacement(
        (section.placement as SectionPlacement | undefined) ?? 'home',
      )
      setIsActive(section.isActive)
      setType(section.type ?? 'products')
      setBody(section.body ?? '')
      setImageUrl(section.imageUrl ?? '')
      setItems(section.items ?? [])
    } else {
      setTitle('')
      setOrder('1')
      // La publicidad del carrito está desactivada para LIVI: toda sección
      // nueva es de home (el hueco se valida con homeDisabled).
      setPlacement('home')
      setIsActive(true)
      setType('products')
      setBody('')
      setImageUrl('')
      setItems([])
    }
  }, [section, homeDisabled])

  const handleSubmit = async () => {
    const dto = {
      title,
      order: parseInt(order, 10) || 1,
      placement,
      isActive,
      type,
      body: type === 'look' ? body : null,
      imageUrl: type === 'look' ? imageUrl || null : null,
      items: type === 'categories' ? items.filter((i) => i.label.trim() && i.imageUrl) : [],
    }
    await onSubmit(dto)
  }

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="lg" scrollBehavior="inside">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1 border-b border-border">
              <span className="font-heading text-xl font-bold text-text">
                {section ? 'Editar Sección' : 'Nueva Sección'}
              </span>
            </ModalHeader>
            <ModalBody>
              <div className="flex flex-col gap-4">
                <Input
                  label="Título"
                  placeholder="Ej: ÚLTIMOS INGRESOS"
                  value={title}
                  onValueChange={setTitle}
                  isRequired
                  classNames={{
                    label: 'text-sm font-medium text-text',
                    input: 'text-sm text-text',
                    inputWrapper: 'border-border',
                  }}
                />

                <Select
                  label="Tipo de sección"
                  selectedKeys={[type]}
                  onSelectionChange={(keys) => {
                    const val = Array.from(keys)[0] as SectionType | undefined
                    if (val) setType(val)
                  }}
                  isRequired
                  classNames={{
                    label: 'text-sm font-medium text-text',
                    value: 'text-sm text-text',
                    trigger: 'border-border',
                  }}
                >
                  {(Object.keys(SECTION_TYPE_LABELS) as SectionType[]).map((k) => (
                    <SelectItem key={k}>{SECTION_TYPE_LABELS[k]}</SelectItem>
                  ))}
                </Select>

                <Select
                  label="Dónde se muestra"
                  selectedKeys={[placement]}
                  onSelectionChange={(keys) => {
                    const val = Array.from(keys)[0] as
                      | SectionPlacement
                      | undefined
                    if (val) setPlacement(val)
                  }}
                  isRequired
                  disabledKeys={homeDisabled ? ['home'] : []}
                  description={
                    homeDisabled
                      ? 'La landing ya tiene sus 2 secciones.'
                      : undefined
                  }
                  classNames={{
                    label: 'text-sm font-medium text-text',
                    value: 'text-sm text-text',
                    trigger: 'border-border',
                  }}
                >
                  <SelectItem key="home">Landing (home)</SelectItem>
                  {/* LIVI no usa la publicidad del carrito por ahora. La
                      opción solo vuelve a aparecer al EDITAR una sección que
                      ya era del carrito, para no romper su formulario. */}
                  {section?.placement === 'cart' ? (
                    <SelectItem key="cart">
                      Carrito — “No te pierdas estos productos”
                    </SelectItem>
                  ) : null}
                </Select>

                <Input
                  type="number"
                  min={1}
                  label="Orden (menor = más arriba)"
                  value={order}
                  onValueChange={setOrder}
                  classNames={{
                    label: 'text-sm font-medium text-text',
                    input: 'text-sm text-text',
                    inputWrapper: 'border-border',
                  }}
                />

                {type === 'look' && (
                  <>
                    <div className="flex flex-col gap-2">
                      <span className="text-sm font-medium text-text">Imagen principal</span>
                      {imageUrl && (
                        <img src={imageUrl} alt="" className="h-28 w-full rounded-md object-cover" />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploading}
                        onChange={(e) => upload(e.target.files?.[0], setImageUrl)}
                        className="text-sm"
                      />
                    </div>
                    <textarea
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      placeholder="Texto descriptivo (opcional)"
                      rows={3}
                      className="rounded-lg border border-border p-3 text-sm text-text"
                    />
                    <p className="text-xs text-text-muted">
                      Los productos se eligen con “Gestionar productos” (hasta 4).
                    </p>
                  </>
                )}

                {type === 'categories' && (
                  <div className="flex flex-col gap-3">
                    <span className="text-sm font-medium text-text">Mosaicos</span>
                    {items.map((it, i) => (
                      <div key={i} className="flex flex-col gap-2 rounded-lg border border-border p-3">
                        <div className="flex gap-2">
                          <Input
                            size="sm"
                            label="Nombre"
                            value={it.label}
                            onValueChange={(v) => patchItem(i, { label: v })}
                          />
                          <Input
                            size="sm"
                            label="Enlace"
                            placeholder="/catalogo/panaleras"
                            value={it.href ?? ''}
                            onValueChange={(v) => patchItem(i, { href: v })}
                          />
                        </div>
                        {it.imageUrl && (
                          <img src={it.imageUrl} alt="" className="h-20 w-full rounded-md object-cover" />
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploading}
                          onChange={(e) =>
                            upload(e.target.files?.[0], (url) => patchItem(i, { imageUrl: url }))
                          }
                          className="text-sm"
                        />
                        <Button
                          size="sm"
                          color="danger"
                          variant="light"
                          onPress={() => setItems((l) => l.filter((_, idx) => idx !== i))}
                        >
                          Quitar
                        </Button>
                      </div>
                    ))}
                    <Button
                      size="sm"
                      variant="flat"
                      onPress={() => setItems((l) => [...l, { label: '', imageUrl: '', href: '' }])}
                    >
                      + Agregar mosaico
                    </Button>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Switch
                    isSelected={isActive}
                    onValueChange={setIsActive}
                    size="sm"
                  >
                    <span className="text-sm text-text">Sección activa</span>
                  </Switch>
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <Button
                color="danger"
                variant="light"
                onPress={onClose}
                isDisabled={isSubmitting}
              >
                Cancelar
              </Button>
              <Button
                color="primary"
                onPress={handleSubmit}
                isLoading={isSubmitting}
                isDisabled={!title.trim() || !order || homeDisabled}
                title={
                  homeDisabled
                    ? 'La landing ya tiene sus 2 secciones'
                    : undefined
                }
              >
                {section ? 'Actualizar' : 'Crear'}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}
