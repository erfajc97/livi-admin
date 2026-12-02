import { comboOrderLines } from '../comboLines'
import { useState, useCallback, useEffect, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { manualSalesService } from '../services/manualSalesService'
import { useProductsQuery } from '@/app/tanstack-queries/productsQuery'
import { settingsService } from '@/app/features/settings/services/settingsService'
import { CARD_SURCHARGE_PCT, FREE_SHIPPING_KEY, getDeliveryCost } from '../data'
import type {
  ManualSaleClient,
  ManualSaleCustomerForm,
  ManualSaleItem,
  ManualSalePayload,
  ManualSaleRecipientForm,
  ManualSaleAddress,
  ClientMode,
  DeliveryMethod,
  DiscountType,
  PaymentMethod,
} from '../types'

const EMPTY_CUSTOMER: ManualSaleCustomerForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  cedula: '',
  city: '',
  province: '',
  address: '',
}

const EMPTY_RECIPIENT: ManualSaleRecipientForm = {
  firstName: '',
  lastName: '',
  phone: '',
  cedula: '',
  province: '',
  city: '',
  address: '',
  reference: '',
}

export function useManualSaleHook() {
  // El canal de redes vende sobre todo a gente que no está registrada, así que
  // el formulario de cliente nuevo es el modo por defecto.
  const [clientMode, setClientMode] = useState<ClientMode>('new')
  const [client, setClient] = useState<ManualSaleClient | null>(null)
  const [customer, setCustomer] =
    useState<ManualSaleCustomerForm>(EMPTY_CUSTOMER)
  const [items, setItems] = useState<ManualSaleItem[]>([])
  const [discountType, setDiscountType] = useState<DiscountType>('per_product')
  const [discountValue, setDiscountValue] = useState('0.00')
  const [couponCode, setCouponCode] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('EFECTIVO')
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>('ENTREGA_PERSONAL')
  const [notes, setNotes] = useState('')
  // Entrega personal / coordinada: monto editable + nota/lugar
  const [shippingCost, setShippingCost] = useState('0.00')
  const [deliveryNote, setDeliveryNote] = useState('')
  const [addressId, setAddressId] = useState<number | null>(null)
  // Quién recibe: por defecto el mismo cliente (todo funciona como siempre).
  const [sameAsCustomer, setSameAsCustomer] = useState(true)
  const [recipient, setRecipient] =
    useState<ManualSaleRecipientForm>(EMPTY_RECIPIENT)
  const [saveRecipientAddress, setSaveRecipientAddress] = useState(false)

  const setRecipientField = useCallback(
    (field: keyof ManualSaleRecipientForm, value: string) => {
      setRecipient((prev) => ({ ...prev, [field]: value }))
    },
    [],
  )

  /** Precarga el bloque "quien recibe" con una dirección guardada del cliente. */
  const fillRecipientFromAddress = useCallback((a: ManualSaleAddress) => {
    const [firstName = '', ...rest] = (a.recipientName ?? '').split(' ')
    setRecipient((prev) => ({
      ...prev,
      firstName: firstName || prev.firstName,
      lastName: rest.join(' ') || prev.lastName,
      phone: a.telefono || prev.phone,
      province: a.provincia,
      city: a.ciudad,
      address: a.direccion,
      reference: a.referencia ?? '',
    }))
  }, [])

  const setCustomerField = useCallback(
    (field: keyof ManualSaleCustomerForm, value: string) => {
      setCustomer((prev) => ({ ...prev, [field]: value }))
    },
    [],
  )

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => manualSalesService.searchUsers(),
  })

  // Direcciones guardadas del cliente registrado
  const { data: addresses = [] } = useQuery({
    queryKey: ['client-addresses', client?.id],
    queryFn: () => manualSalesService.getUserAddresses(client!.id),
    enabled: clientMode === 'existing' && !!client,
  })

  // Preselecciona la predeterminada (el backend las ordena default primero)
  useEffect(() => {
    if (clientMode !== 'existing' || !client) {
      setAddressId(null)
      return
    }
    setAddressId((prev) =>
      prev && addresses.some((a) => a.id === prev)
        ? prev
        : ((addresses.find((a) => a.isDefault) ?? addresses[0])?.id ?? null),
    )
  }, [clientMode, client, addresses])

  // Envío gratis desde un monto (Ajustes). Solo para mostrar el total: el
  // servidor lo aplica con el mismo ajuste al registrar la venta.
  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: settingsService.getAll,
  })
  const freeShippingThreshold = useMemo(() => {
    const raw = settings?.find((st) => st.key === FREE_SHIPPING_KEY)?.value
    const n = Number(raw)
    return Number.isFinite(n) && n > 0 ? n : 0
  }, [settings])

  // Búsqueda de productos contra el servidor. Antes se traían los primeros 100
  // y se filtraban en el navegador: con el catálogo actual (200+) los productos
  // más viejos —los que ya salieron en pedidos— nunca aparecían en el buscador.
  const [productSearch, setProductSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(productSearch.trim()), 300)
    return () => clearTimeout(timer)
  }, [productSearch])

  const { data: paginatedProducts, isFetching: productsLoading } =
    useProductsQuery({
      limit: 50,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      sortBy: 'name',
      sortOrder: 'ASC',
    })
  const allProducts = paginatedProducts?.data ?? []
  const productsTotal = paginatedProducts?.total ?? 0

  // Stable key: combos identified by comboId, products by variationId, base products by productId
  const itemKey = (i: {
    comboId?: number
    productVariationId?: number
    productId?: number
  }) =>
    i.comboId
      ? `combo-${i.comboId}`
      : i.productVariationId
        ? `var-${i.productVariationId}`
        : `prod-${i.productId}`

  const addItem = useCallback((newItem: Omit<ManualSaleItem, 'quantity'>) => {
    setItems((prev) => {
      const key = itemKey(newItem)
      const existing = prev.find((i) => itemKey(i) === key)
      if (existing) {
        return prev.map((i) =>
          itemKey(i) === key ? { ...i, quantity: i.quantity + 1 } : i,
        )
      }
      return [...prev, { ...newItem, quantity: 1 }]
    })
  }, [])

  const updateItemQuantity = useCallback((key: string, quantity: number) => {
    if (quantity < 1) return
    setItems((prev) =>
      prev.map((i) => (itemKey(i) === key ? { ...i, quantity } : i)),
    )
  }, [])

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => itemKey(i) !== key))
  }, [])

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [items],
  )

  const discountAmount = useMemo(() => {
    const val = parseFloat(discountValue) || 0
    if (discountType === 'percentage') return (subtotal * val) / 100
    return val // fixed or per_product
  }, [subtotal, discountType, discountValue])

  const isPersonalDelivery = deliveryMethod === 'ENTREGA_PERSONAL'

  const deliveryCost = useMemo(() => {
    // Entrega coordinada: el monto lo digita el admin y no entra al envío gratis.
    if (isPersonalDelivery) return Math.max(0, parseFloat(shippingCost) || 0)
    const base = getDeliveryCost(deliveryMethod)
    const afterDiscount = Math.max(0, subtotal - discountAmount)
    return freeShippingThreshold > 0 && afterDiscount >= freeShippingThreshold
      ? 0
      : base
  }, [
    isPersonalDelivery,
    shippingCost,
    deliveryMethod,
    subtotal,
    discountAmount,
    freeShippingThreshold,
  ])

  const cardSurcharge = useMemo(
    () =>
      paymentMethod === 'TARJETA'
        ? Math.round(
            (Math.max(0, subtotal - discountAmount) + deliveryCost) *
              CARD_SURCHARGE_PCT,
          ) / 100
        : 0,
    [paymentMethod, subtotal, discountAmount, deliveryCost],
  )

  const total = useMemo(
    () => Math.max(0, subtotal - discountAmount) + deliveryCost + cardSurcharge,
    [subtotal, discountAmount, deliveryCost, cardSurcharge],
  )

  const orderNumber = useMemo(() => {
    const now = new Date()
    return `NV-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`
  }, [])

  const resetForm = useCallback(() => {
    setClient(null)
    setCustomer(EMPTY_CUSTOMER)
    setItems([])
    setDiscountType('per_product')
    setDiscountValue('0.00')
    setCouponCode('')
    setPaymentMethod('EFECTIVO')
    setDeliveryMethod('ENTREGA_PERSONAL')
    setNotes('')
    setShippingCost('0.00')
    setDeliveryNote('')
    setAddressId(null)
    setSameAsCustomer(true)
    setRecipient(EMPTY_RECIPIENT)
    setSaveRecipientAddress(false)
  }, [])

  const needsShipment = deliveryMethod.startsWith('SERVIENTREGA')

  /**
   * Qué falta para poder registrar la venta. Con envío la dirección no es
   * opcional: sin ella no hay a dónde despachar ni qué poner en el correo.
   */
  const recipientError = useMemo(() => {
    if (sameAsCustomer) return null
    if (!recipient.firstName.trim() || !recipient.lastName.trim()) {
      return 'Falta el nombre y apellido de quien recibe'
    }
    if (!recipient.phone.trim()) return 'Falta el teléfono de quien recibe'
    if (needsShipment) {
      if (!recipient.province.trim()) return 'Falta la provincia de quien recibe'
      if (!recipient.city.trim()) return 'Falta la ciudad de quien recibe'
      if (!recipient.address.trim()) return 'Falta la dirección de quien recibe'
      if (!recipient.reference.trim()) {
        return 'Falta la referencia de la dirección de quien recibe'
      }
    }
    return null
  }, [sameAsCustomer, recipient, needsShipment])

  const customerError = useMemo(() => {
    if (clientMode === 'existing') {
      if (!client) return 'Selecciona un cliente'
      // Con destinatario distinto la dirección es la suya, no la del cliente.
      if (needsShipment && sameAsCustomer && !addressId) {
        return 'Selecciona o agrega una dirección'
      }
      return recipientError
    }
    if (!customer.firstName.trim()) return 'Falta el nombre del cliente'
    if (!customer.email.trim()) return 'Falta el correo del cliente'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
      return 'El correo del cliente no es válido'
    }
    if (needsShipment && sameAsCustomer && !customer.address.trim()) {
      return 'Falta la dirección de envío'
    }
    if (needsShipment && sameAsCustomer && !customer.city.trim()) {
      return 'Falta la ciudad'
    }
    return recipientError
  }, [
    clientMode,
    client,
    customer,
    needsShipment,
    addressId,
    sameAsCustomer,
    recipientError,
  ])

  const buildPayload = useCallback((): ManualSalePayload => {
    // Expand combos into individual order items; regular items pass through
    // (el precio del combo se reparte entre sus productos: priceOverride)
    const expandedItems = items.flatMap((i): ManualSalePayload['items'] => {
      if (i.comboId && i.comboProducts && i.comboProducts.length > 0) {
        return comboOrderLines(i.price, i.quantity, i.comboProducts)
      }
      return [
        {
          ...(i.productVariationId
            ? { productVariationId: i.productVariationId }
            : { productId: i.productId }),
          quantity: i.quantity,
        },
      ]
    })

    const trimmed = (value: string) => value.trim() || undefined

    return {
      ...(clientMode === 'existing'
        ? {
            userId: client!.id,
            addressId: sameAsCustomer ? (addressId ?? undefined) : undefined,
          }
        : {
            customer: {
              firstName: customer.firstName.trim(),
              lastName: trimmed(customer.lastName),
              email: customer.email.trim(),
              phone: trimmed(customer.phone),
              cedula: trimmed(customer.cedula),
              city: trimmed(customer.city),
              province: trimmed(customer.province),
              address: trimmed(customer.address),
            },
          }),
      items: expandedItems,
      paymentMethod,
      deliveryMethod,
      ...(sameAsCustomer
        ? {}
        : {
            recipient: {
              firstName: recipient.firstName.trim(),
              lastName: recipient.lastName.trim(),
              phone: recipient.phone.trim(),
              cedula: trimmed(recipient.cedula),
              ...(needsShipment
                ? {
                    province: trimmed(recipient.province),
                    city: trimmed(recipient.city),
                    address: trimmed(recipient.address),
                    reference: trimmed(recipient.reference),
                    saveToCustomer:
                      clientMode === 'existing' && saveRecipientAddress,
                  }
                : {}),
            },
          }),
      ...(isPersonalDelivery
        ? { shippingCost: deliveryCost, deliveryNote: trimmed(deliveryNote) }
        : {}),
      // Con cupón, el servidor calcula el descuento.
      ...(couponCode.trim()
        ? { couponCode: couponCode.trim().toUpperCase() }
        : { discountAmount: discountAmount > 0 ? discountAmount : undefined }),
      notes: notes ? `[Venta manual] ${notes}` : '[Venta manual]',
    }
  }, [
    clientMode,
    client,
    customer,
    items,
    paymentMethod,
    deliveryMethod,
    isPersonalDelivery,
    deliveryCost,
    deliveryNote,
    addressId,
    discountAmount,
    couponCode,
    notes,
    sameAsCustomer,
    recipient,
    needsShipment,
    saveRecipientAddress,
  ])

  const canSubmit = !customerError && items.length > 0

  return {
    // State
    clientMode,
    client,
    customer,
    items,
    discountType,
    discountValue,
    couponCode,
    paymentMethod,
    deliveryMethod,
    needsShipment,
    notes,
    shippingCost,
    deliveryNote,
    addresses,
    addressId,
    sameAsCustomer,
    recipient,
    saveRecipientAddress,
    freeShippingThreshold,
    users,
    allProducts,
    productsLoading,
    productsTotal,
    productSearch,
    subtotal,
    discountAmount,
    deliveryCost,
    cardSurcharge,
    total,
    orderNumber,
    canSubmit,
    customerError,
    // Setters
    setClientMode,
    setClient,
    setCustomerField,
    setProductSearch,
    setDiscountType,
    setDiscountValue,
    setCouponCode,
    setPaymentMethod,
    setDeliveryMethod,
    setNotes,
    setShippingCost,
    setDeliveryNote,
    setAddressId,
    setSameAsCustomer,
    setRecipientField,
    fillRecipientFromAddress,
    setSaveRecipientAddress,
    // Item handlers
    addItem,
    updateItemQuantity,
    removeItem,
    // Actions
    resetForm,
    buildPayload,
  }
}
