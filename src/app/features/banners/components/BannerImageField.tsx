import { useEffect, useRef, useState } from 'react'
import { Button } from '@heroui/react'
import { formatFileSize } from '@/app/helpers/bannerMedia'

interface BannerImageFieldProps {
  label: string
  hint: string
  preview: string | null
  /** La vista previa es un video, no una imagen. */
  previewIsVideo?: boolean
  previewAlt: string
  /** Por defecto solo imágenes; el campo principal también acepta video. */
  accept?: string
  /** Devuelve `false` si rechazó el archivo (formato o peso), para no dejar
   *  el nombre de un archivo que nunca se va a subir. */
  onChange: (file: File | null) => void | boolean
}

export default function BannerImageField({
  label,
  hint,
  preview,
  previewIsVideo = false,
  previewAlt,
  accept = 'image/*',
  onChange,
}: BannerImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [selected, setSelected] = useState<{
    name: string
    size: number
  } | null>(null)

  useEffect(() => {
    if (!preview) setSelected(null)
  }, [preview])

  const status = selected
    ? `${selected.name} · ${formatFileSize(selected.size)}`
    : preview
      ? previewIsVideo
        ? 'Video actual'
        : 'Imagen actual'
      : 'Ningún archivo seleccionado'

  return (
    <div className="min-w-0">
      <p className="mb-2 text-sm text-text">{label}</p>
      {preview &&
        (previewIsVideo ? (
          // `muted` + sin autoplay: la previsualización no debe arrancar sola
          // ni sonar dentro del panel.
          <video
            src={preview}
            controls
            muted
            playsInline
            preload="metadata"
            className="mb-2 h-28 w-full rounded-lg bg-black object-contain"
            aria-label={previewAlt}
          />
        ) : (
          <img
            src={preview}
            alt={previewAlt}
            className="mb-2 h-28 w-full rounded-lg object-cover"
          />
        ))}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0] ?? null
          const accepted = onChange(file) !== false
          setSelected(
            file && accepted ? { name: file.name, size: file.size } : null,
          )
          // Permite re-elegir el mismo archivo después de un rechazo.
          e.target.value = ''
        }}
      />
      <Button
        size="sm"
        variant="flat"
        color="warning"
        className="w-full max-w-full"
        onPress={() => inputRef.current?.click()}
      >
        Elegir archivo
      </Button>
      <p className="mt-1 truncate text-xs text-text-muted" title={status}>
        {status}
      </p>
      <p className="mt-1 text-xs leading-snug text-text-muted">{hint}</p>
    </div>
  )
}
