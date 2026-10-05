export type BannerType =
  | 'hero'
  | 'category'
  | 'brand'
  | 'navbar'
  | 'catalog_perfumes'
  | 'catalog_bajo_pedido'

export type BannerMediaType = 'image' | 'video'

export interface Banner {
  id: string | number
  title: string
  subtitle: string | null
  imageUrl: string | null
  imageKey: string | null
  /** Qué hay en `imageUrl`. Los banners antiguos no lo traen. */
  mediaType?: BannerMediaType
  /** Arte vertical para teléfono. Si es null el front usa `imageUrl`. */
  mobileImageUrl: string | null
  mobileImageKey: string | null
  link: string | null
  buttonText: string | null
  type: BannerType
  isVisible: boolean
  position: number
  categoryId: number | null
  marcaId: number | null
  category: { id: number; name: string } | null
  marca: { id: number; name: string } | null
  createdAt: string
  updatedAt: string
}

export interface CreateBannerPayload {
  title: string
  subtitle?: string
  link?: string
  buttonText?: string
  type?: BannerType
  isVisible?: boolean
  position?: number
  categoryId?: number
  marcaId?: number
}

export interface UpdateBannerPayload {
  title?: string
  subtitle?: string
  link?: string
  buttonText?: string
  type?: BannerType
  isVisible?: boolean
  position?: number
  categoryId?: number
  marcaId?: number
}

export interface BannerFormData {
  title: string
  subtitle: string
  link: string
  buttonText: string
  type: BannerType
  isVisible: boolean
  categoryId: string
  marcaId: string
}
