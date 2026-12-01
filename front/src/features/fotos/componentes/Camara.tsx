import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Loader2 } from 'lucide-react'
import type { Angulo } from '@/features/fotos/tipos'
import { ANGULOS } from '@/features/fotos/tipos'
import { capturarVideo, comprimirArchivo } from '@/features/fotos/imagen'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/**
 * Visor de cámara (guía: componente "Visor de cámara").
 * Usa la cámara trasera de la tablet con getUserMedia. El navegador solo la permite en HTTPS
 * o en localhost; si no está disponible, se ofrece elegir la foto (en la tablet abre la app de cámara).
 */
export function Camara({
  angulo,
  folio,
  tomadas,
  onCambiarAngulo,
  onCaptura,
}: {
  angulo: Angulo
  folio: string
  tomadas: Angulo[]
  onCambiarAngulo: (a: Angulo) => void
  onCaptura: (foto: Blob) => void
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const archivoRef = useRef<HTMLInputElement>(null)
  const [estado, setEstado] = useState<'iniciando' | 'lista' | 'sin-camara'>('iniciando')
  const [procesando, setProcesando] = useState(false)
  const actual = ANGULOS.findIndex((a) => a.valor === angulo)

  useEffect(() => {
    let vivo = true
    let stream: MediaStream | null = null
    if (!navigator.mediaDevices?.getUserMedia) {
      setEstado('sin-camara')
      return
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false })
      .then((s) => {
        if (!vivo) return s.getTracks().forEach((t) => t.stop())
        stream = s
        if (videoRef.current) videoRef.current.srcObject = s
        setEstado('lista')
      })
      .catch(() => vivo && setEstado('sin-camara'))
    return () => {
      vivo = false
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  async function procesar(obtener: () => Promise<Blob>) {
    setProcesando(true)
    try {
      onCaptura(await obtener())
    } finally {
      setProcesando(false)
    }
  }

  function tomar() {
    const video = videoRef.current
    if (estado === 'lista' && video && video.videoWidth > 0) void procesar(() => capturarVideo(video))
    else archivoRef.current?.click()
  }

  return (
    <section aria-label="Cámara" className="overflow-hidden rounded-lg bg-gris-900 text-blanco">
      <header className="flex items-center justify-between px-4 py-3 text-sm">
        <p className="font-semibold">
          {ANGULOS[actual].label} · {actual + 1} de 3
        </p>
        <p className="font-mono text-gris-300">{folio}</p>
      </header>

      <div className="relative aspect-[4/3] bg-gris-700">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={cn('absolute inset-0 size-full object-cover', estado !== 'lista' && 'hidden')}
        />
        {/* Guía de encuadre: mismo lugar en cada sesión para que las fotos sean comparables */}
        <svg viewBox="0 0 400 300" className="pointer-events-none absolute inset-0 size-full" aria-hidden>
          <ellipse cx="200" cy="140" rx="62" ry="92" fill="none" stroke="white" strokeWidth="2" strokeDasharray="7 6" />
        </svg>
        <p className="absolute inset-x-0 bottom-4 px-4 text-center text-sm drop-shadow">
          {estado === 'sin-camara'
            ? 'Cámara no disponible aquí. Toca el botón para tomar o elegir la foto.'
            : ANGULOS[actual].indicacion}
        </p>
        {estado === 'iniciando' && (
          <Loader2 className="absolute left-1/2 top-1/2 size-8 -translate-x-1/2 -translate-y-1/2 animate-spin" aria-label="Abriendo cámara" />
        )}
      </div>

      <footer className="flex items-center justify-between gap-3 px-4 py-3">
        <div role="radiogroup" aria-label="Ángulo" className="flex flex-wrap gap-2">
          {ANGULOS.map((a) => (
            <button
              key={a.valor}
              type="button"
              role="radio"
              aria-checked={a.valor === angulo}
              onClick={() => onCambiarAngulo(a.valor)}
              className={cn(
                'h-11 rounded-full border px-4 text-sm transition-colors',
                a.valor === angulo
                  ? 'border-azul-300 bg-azul-50 text-azul-700'
                  : 'border-gris-500 bg-blanco text-gris-900 hover:bg-gris-100',
              )}
            >
              {tomadas.includes(a.valor) ? '✓ ' : ''}
              {a.corto}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {estado === 'lista' && (
            <Button variant="icon" size="icon" onClick={() => archivoRef.current?.click()} aria-label="Elegir foto desde archivo">
              <ImagePlus aria-hidden />
            </Button>
          )}
          <button
            type="button"
            onClick={tomar}
            disabled={procesando || estado === 'iniciando'}
            aria-label={`Tomar foto: ${ANGULOS[actual].label}`}
            className="size-14 shrink-0 rounded-full border-4 border-gris-300 bg-blanco transition-transform active:scale-95 disabled:opacity-50"
          />
        </div>
        <input
          ref={archivoRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const archivo = e.target.files?.[0]
            e.target.value = ''
            if (archivo) void procesar(() => comprimirArchivo(archivo))
          }}
        />
      </footer>
    </section>
  )
}
