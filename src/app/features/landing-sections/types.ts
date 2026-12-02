export interface Product {
  id: number
  name: string
  price: number
  imageUrl?: string
  isActive: boolean
}

/** Dónde se pinta la sección: home o recomendados del carrito. */
export type SectionPlacement = 'home' | 'cart'

export type SectionType = 'products' | 'categories' | 'look'

export interface SectionItem {
  label: string
  imageUrl: string
  href?: string
}

export const SECTION_TYPE_LABELS: Record<SectionType, string> = {
  products: 'Carrusel de productos',
  categories: 'Mosaicos de categorías (nombre + imagen)',
  look: 'Diseño + productos ("Completa el look")',
}

export interface LandingSection {
  type?: SectionType
  body?: string | null
  imageUrl?: string | null
  items?: SectionItem[]
  id: number
  title: string
  order: number
  placement: SectionPlacement
  isActive: boolean
  products: Product[]
  createdAt: string
  updatedAt: string
}

export interface CreateLandingSectionDto {
  type?: SectionType
  body?: string | null
  imageUrl?: string | null
  items?: SectionItem[]
  title: string
  order: number
  placement?: SectionPlacement
  isActive?: boolean
  productIds?: number[]
}

export interface UpdateLandingSectionDto {
  type?: SectionType
  body?: string | null
  imageUrl?: string | null
  items?: SectionItem[]
  title?: string
  order?: number
  placement?: SectionPlacement
  isActive?: boolean
  productIds?: number[]
}
