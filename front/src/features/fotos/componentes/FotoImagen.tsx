import { useEffect, useState } from 'react'
import { Camera, ImageOff } from 'lucide-react'
import { fotosApi } from '@/features/fotos/api'
import type { Fotografia } from '@/features/fotos/tipos'
import { cn } from '@/lib/utils'

/**
 * Imagen de una foto clínica. No se usa <img src={archivo_url}> directo porque el archivo
 * requiere el token de sesión: se descarga como Blob y se muestra con una URL local.
 */
export function FotoImagen({ foto, alt, className }: { foto: Fotografia; alt: string; className?: string }) {
  const [url, setUrl] = useState<string | null>(null)
  const [fallo, setFallo] = useState(false)

  useEffect(() => {
    let vivo = true
    let creada: string | null = null
    setUrl(null)
    setFallo(false)
    fotosApi
      .imagen(foto)
      .then((blob) => {
        if (!vivo) return
        creada = URL.createObjectURL(blob)
        setUrl(creada)
      })
      .catch(() => vivo && setFallo(true))
    return () => {
      vivo = false
      if (creada) URL.revokeObjectURL(creada)
    }
  }, [foto])

  if (url) return <img src={url} alt={alt} className={cn('size-full object-cover', className)} />
  return (
    <div
      role="img"
      aria-label={fallo ? `${alt}: no se pudo cargar` : `${alt}: cargando`}
      className={cn('flex size-full items-center justify-center bg-rosa-50', className)}
    >
      {fallo ? (
        <ImageOff className="size-6 text-gris-300" aria-hidden />
      ) : (
        <Camera className="size-6 animate-pulse text-rosa-300" aria-hidden />
      )}
    </div>
  )
}
