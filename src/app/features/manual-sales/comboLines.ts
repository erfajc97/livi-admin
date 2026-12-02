import type { ComboLineProduct } from './types'

export interface ComboOrderLine {
  productId?: number
  productVariationId?: number
  quantity: number
  priceOverride: number
}

/**
 * Líneas de orden de un combo. El precio del combo se reparte POR UNIDAD y los
 * centavos sobrantes van a las últimas unidades, de modo que
 * Σ(precio unitario × cantidad) === precio del combo × cantidad vendida.
 * Sin esto la venta manual cobraba cada producto a precio de catálogo.
 */
export function comboOrderLines(
  comboPrice: number,
  comboQuantity: number,
  products: ComboLineProduct[],
): ComboOrderLine[] {
  const units = products.reduce((n, cp) => n + (cp.quantity || 1), 0)
  if (!products.length || units <= 0) return []

  const totalCents = Math.round(comboPrice * 100)
  const baseCents = Math.floor(totalCents / units)
  let extra = totalCents - baseCents * units

  const lines: ComboOrderLine[] = []
  for (let i = products.length - 1; i >= 0; i--) {
    const cp = products[i]
    const q = cp.quantity || 1
    const withExtra = Math.min(q, extra)
    extra -= withExtra
    const ref = cp.productVariationId
      ? { productVariationId: cp.productVariationId }
      : { productId: cp.productId }
    if (q - withExtra > 0) {
      lines.push({ ...ref, quantity: (q - withExtra) * comboQuantity, priceOverride: baseCents / 100 })
    }
    if (withExtra > 0) {
      lines.push({ ...ref, quantity: withExtra * comboQuantity, priceOverride: (baseCents + 1) / 100 })
    }
  }
  return lines.reverse()
}
