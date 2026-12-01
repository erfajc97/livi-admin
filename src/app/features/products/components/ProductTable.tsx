import { useCallback } from 'react'
import { Button, Chip } from '@heroui/react'
import { ImageOff, Pencil, Trash2 } from 'lucide-react'
import { CustomTableNextUi } from '@/app/components/UI/table-nextui/CustomTableNextUi'
import { productColumns } from '../data'
import type { Product } from '../types'

interface ProductTableProps {
  products: Product[]
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
}

/* ── Piezas compartidas por la tabla (≥ md) y las tarjetas (móvil) ──────── */

function Thumb({ product, size }: { product: Product; size: 'sm' | 'md' }) {
  const src = product.imageUrl || product.images?.[0]?.url
  const box = size === 'md' ? 'h-14 w-14' : 'h-16 w-16'
  return src ? (
    <img
      src={src}
      alt={product.name}
      loading="lazy"
      className={`${box} shrink-0 rounded-xl border border-border bg-bg-alt object-cover`}
    />
  ) : (
    <div
      className={`${box} flex shrink-0 items-center justify-center rounded-xl border border-border bg-bg-alt text-text-muted`}
    >
      <ImageOff size={18} />
    </div>
  )
}

function PriceText({ product }: { product: Product }) {
  const price = Number(product.price)
  const discount = Number(product.discount ?? 0)
  if (discount > 0) {
    return (
      <div className="flex flex-col leading-tight">
        <span className="font-semibold text-success">
          ${(price * (1 - discount / 100)).toFixed(2)}
        </span>
        <span className="text-xs text-text-muted">
          <span className="line-through">${price.toFixed(2)}</span>
          <span className="ml-1 font-medium text-danger">-{discount}%</span>
        </span>
      </div>
    )
  }
  return <span className="font-semibold text-text">${price.toFixed(2)}</span>
}

function StockChip({ stock }: { stock: number }) {
  return (
    <Chip
      size="sm"
      variant="flat"
      color={stock > 10 ? 'success' : stock > 0 ? 'warning' : 'danger'}
    >
      {stock > 0 ? `${stock} en stock` : 'Agotado'}
    </Chip>
  )
}

function StatusChip({ active }: { active: boolean }) {
  return (
    <Chip size="sm" variant="dot" color={active ? 'success' : 'default'}>
      {active ? 'Activo' : 'Inactivo'}
    </Chip>
  )
}

function RowActions({
  product,
  onEdit,
  onDelete,
}: {
  product: Product
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
}) {
  return (
    <div className="flex gap-1">
      <Button
        isIconOnly
        size="sm"
        variant="flat"
        aria-label={`Editar ${product.name}`}
        onPress={() => onEdit(product)}
      >
        <Pencil size={16} className="text-accent" />
      </Button>
      <Button
        isIconOnly
        size="sm"
        variant="flat"
        aria-label={`Eliminar ${product.name}`}
        onPress={() => onDelete(product)}
      >
        <Trash2 size={16} className="text-danger" />
      </Button>
    </div>
  )
}

export default function ProductTable({
  products,
  onEdit,
  onDelete,
}: ProductTableProps) {
  const renderCell = useCallback(
    (item: Product, columnKey: string) => {
      switch (columnKey) {
        case 'imageUrl':
          return <Thumb product={item} size="md" />
        case 'name':
          return (
            <div className="min-w-[180px]">
              <p className="font-medium text-text">{item.name}</p>
              {item.category && (
                <p className="text-xs text-text-muted">{item.category.name}</p>
              )}
            </div>
          )
        case 'price':
          return <PriceText product={item} />
        case 'stock':
          return <StockChip stock={item.stock} />
        case 'category':
          return (
            <div>
              <p className="text-sm font-medium text-text">
                {item.category?.name ?? '—'}
              </p>
              {item.marca && (
                <p className="text-xs text-text-muted">{item.marca.name}</p>
              )}
            </div>
          )
        case 'isActive':
          return <StatusChip active={item.isActive} />
        case 'actions':
          return <RowActions product={item} onEdit={onEdit} onDelete={onDelete} />
        default: {
          const value = item[columnKey as keyof Product]
          return typeof value === 'string' || typeof value === 'number'
            ? value
            : '—'
        }
      }
    },
    [onEdit, onDelete],
  )

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface px-4 py-14 text-center text-sm text-text-muted">
        No hay productos registrados
      </div>
    )
  }

  return (
    <>
      {/* Móvil / tablet vertical: una tarjeta por producto (la tabla de 7
          columnas obligaba a hacer scroll horizontal). */}
      <ul className="flex flex-col gap-3 md:hidden">
        {products.map((p) => (
          <li
            key={p.id}
            className="flex gap-3 rounded-2xl border border-border bg-surface p-3"
          >
            <Thumb product={p} size="sm" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="min-w-0">
                <p className="truncate font-medium text-text">{p.name}</p>
                <p className="truncate text-xs text-text-muted">
                  {[p.category?.name, p.marca?.name].filter(Boolean).join(' · ') ||
                    'Sin categoría'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <PriceText product={p} />
                <StockChip stock={p.stock} />
                <StatusChip active={p.isActive} />
              </div>
            </div>
            <div className="flex shrink-0 flex-col justify-between gap-1">
              <Button
                isIconOnly
                size="sm"
                variant="flat"
                aria-label={`Editar ${p.name}`}
                onPress={() => onEdit(p)}
              >
                <Pencil size={16} className="text-accent" />
              </Button>
              <Button
                isIconOnly
                size="sm"
                variant="flat"
                aria-label={`Eliminar ${p.name}`}
                onPress={() => onDelete(p)}
              >
                <Trash2 size={16} className="text-danger" />
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden md:block">
        <CustomTableNextUi<Product & { id: string | number }>
          items={products.map((p) => ({ ...p, id: p.id }))}
          columns={productColumns}
          renderCell={renderCell}
          emptyContent="No hay productos registrados"
        />
      </div>
    </>
  )
}
