import { useState } from 'react'
import { addToast } from '@heroui/react'
import type {
  Banner,
  BannerFormData,
  BannerType,
  CreateBannerPayload,
  UpdateBannerPayload,
} from '../types'
import {
  useCreateBannerMutation,
  useUpdateBannerMutation,
} from '../mutations/useBannerMutations'
import {
  ALLOWED_VIDEO_TYPES,
  MAX_VIDEO_SIZE,
  formatFileSize,
  isVideoUrl,
} from '@/app/helpers/bannerMedia'

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_SIZE = 5 * 1024 * 1024

const buildEmptyForm = (type: BannerType): BannerFormData => ({
  title: '',
  subtitle: '',
  link: '',
  buttonText: '',
  type,
  isVisible: true,
  categoryId: '',
  marcaId: '',
})

interface UseBannerFormHookParams {
  id: string | null
  onSuccess: () => void
  /** Tipo de banner fijo para esta vista (hero, navbar, …). Default 'hero'. */
  defaultType?: BannerType
}

export function useBannerFormHook({
  id,
  onSuccess,
  defaultType = 'hero',
}: UseBannerFormHookParams) {
  const [formData, setFormData] = useState<BannerFormData>(() =>
    buildEmptyForm(defaultType),
  )
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  // El campo principal admite imagen o video: hay que recordar cuál es para
  // previsualizarlo con <img> o con <video>.
  const [imagePreviewIsVideo, setImagePreviewIsVideo] = useState(false)
  // Arte vertical opcional: si no se sube, el front reutiliza el de escritorio.
  const [mobileImageFile, setMobileImageFile] = useState<File | null>(null)
  const [mobileImagePreview, setMobileImagePreview] = useState<string | null>(
    null,
  )

  const createMutation = useCreateBannerMutation()
  const updateMutation = useUpdateBannerMutation()

  const isThereId = Boolean(id)
  const isSubmitting = createMutation.isPending || updateMutation.isPending

  const onInputChange = (
    field: keyof BannerFormData,
    value: string | boolean,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  /** Valida tipo y peso de una imagen. Devuelve false si el archivo no sirve. */
  const isValidImage = (file: File) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      addToast({
        title: 'Formato no permitido. Usa JPG, PNG o WEBP.',
        color: 'danger',
      })
      return false
    }
    if (file.size > MAX_IMAGE_SIZE) {
      addToast({ title: 'La imagen no debe superar los 5 MB.', color: 'danger' })
      return false
    }
    return true
  }

  /**
   * El campo principal acepta imagen o video (portada de la home). El video
   * no se recomprime en el navegador, así que el tope es el de Cloudinary.
   */
  const isValidMedia = (file: File) => {
    if (ALLOWED_VIDEO_TYPES.includes(file.type) || file.type.startsWith('video/')) {
      if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
        addToast({
          title: 'Formato de video no permitido. Usa MP4, WEBM o MOV.',
          color: 'danger',
        })
        return false
      }
      if (file.size > MAX_VIDEO_SIZE) {
        addToast({
          title: `El video pesa ${formatFileSize(file.size)} y el máximo es 100 MB.`,
          color: 'danger',
        })
        return false
      }
      return true
    }
    return isValidImage(file)
  }

  const onMobileImageChange = (file: File | null) => {
    if (file && !isValidImage(file)) return false

    setMobileImagePreview((prev) => {
      if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev)
      return file ? URL.createObjectURL(file) : null
    })
    setMobileImageFile(file)
    return true
  }

  const onImageChange = (file: File | null) => {
    if (file && !isValidMedia(file)) return false

    setImagePreview((prev) => {
      if (prev && prev.startsWith('blob:')) {
        URL.revokeObjectURL(prev)
      }
      return file ? URL.createObjectURL(file) : null
    })
    setImageFile(file)
    setImagePreviewIsVideo(Boolean(file?.type.startsWith('video/')))
    return true
  }

  const handleToEditForm = (banner: Banner) => {
    setFormData({
      title: banner.title,
      subtitle: banner.subtitle ?? '',
      link: banner.link ?? '',
      buttonText: banner.buttonText ?? '',
      type: banner.type ?? defaultType,
      isVisible: banner.isVisible,
      categoryId: banner.categoryId ? String(banner.categoryId) : '',
      marcaId: banner.marcaId ? String(banner.marcaId) : '',
    })
    setImagePreview(banner.imageUrl)
    setImageFile(null)
    // Los banners creados antes de `mediaType` no lo traen: se deduce de la URL.
    setImagePreviewIsVideo(
      banner.mediaType === 'video' || isVideoUrl(banner.imageUrl),
    )
    setMobileImagePreview(banner.mobileImageUrl ?? null)
    setMobileImageFile(null)
  }

  const resetForm = (type: BannerType = defaultType) => {
    setFormData(buildEmptyForm(type))
    setImageFile(null)
    setImagePreview(null)
    setImagePreviewIsVideo(false)
    setMobileImageFile(null)
    setMobileImagePreview(null)
  }

  const handleSubmit = () => {
    // Los textos van tal cual (incluido vacío): así el admin puede dejar un
    // banner sin titular/descripción o limpiarlos al editar.
    const base: Omit<CreateBannerPayload, 'title'> = {
      subtitle: formData.subtitle,
      link: formData.link,
      buttonText: formData.buttonText,
      type: formData.type,
      isVisible: formData.isVisible,
      categoryId: formData.categoryId ? Number(formData.categoryId) : undefined,
      marcaId: formData.marcaId ? Number(formData.marcaId) : undefined,
    }

    if (isThereId && id) {
      const payload: UpdateBannerPayload = { title: formData.title, ...base }
      updateMutation.mutate(
        {
          id,
          data: payload,
          file: imageFile ?? undefined,
          mobileFile: mobileImageFile ?? undefined,
        },
        { onSuccess },
      )
    } else {
      const payload: CreateBannerPayload = { title: formData.title, ...base }
      createMutation.mutate(
        {
          data: payload,
          file: imageFile ?? undefined,
          mobileFile: mobileImageFile ?? undefined,
        },
        { onSuccess },
      )
    }
  }

  return {
    formData,
    imagePreview,
    imagePreviewIsVideo,
    mobileImagePreview,
    isThereId,
    isSubmitting,
    onInputChange,
    onImageChange,
    onMobileImageChange,
    handleToEditForm,
    resetForm,
    handleSubmit,
  }
}
