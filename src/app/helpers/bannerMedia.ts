/**
 * La portada de la home puede ser una imagen o un video. El backend guarda la
 * URL en el mismo campo (`imageUrl`) y marca `mediaType`, pero los banners
 * creados antes de esa columna no lo traen: estas utilidades deducen el tipo
 * desde la URL para que el panel pueda previsualizar igual.
 */

/** Formatos de video que acepta el backend (y que reproduce un navegador). */
export const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime']

/** Lo que se ofrece en el selector de archivos del campo principal. */
export const BANNER_MEDIA_ACCEPT = 'image/*,video/mp4,video/webm'

/** Tope de Cloudinary para video. */
export const MAX_VIDEO_SIZE = 100 * 1024 * 1024

const VIDEO_EXTENSIONS = /\.(mp4|webm|mov|m4v)(\?.*)?$/i

/** `true` si la URL apunta a un video (por extensión o por la ruta de Cloudinary). */
export function isVideoUrl(url?: string | null): boolean {
  if (!url) return false
  return VIDEO_EXTENSIONS.test(url) || url.includes('/video/upload/')
}

/** Peso legible para mostrar junto al nombre del archivo elegido. */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
