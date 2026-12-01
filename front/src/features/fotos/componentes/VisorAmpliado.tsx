import { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { Fotografia } from '@/features/fotos/tipos'
import { ANGULO_LABEL } from '@/features/fotos/tipos'
import { Button } from '@/components/ui/button'
import { formatFecha, formatHora } from '@/lib/utils'
import { FotoImagen } from './FotoImagen'

/**
 * Vista ampliada de una foto, con anterior/siguiente dentro de la lista que se está viendo.
 * Se cierra con Esc, con el botón o tocando fuera; las flechas del teclado cambian de foto.
 */
export function VisorAmpliado({
  fotos,
  indice,
  onCambiar,
  onCerrar,
}: {
  fotos: Fotografia[]
  indice: number
  onCambiar: (i: number) => void
  onCerrar: () => void
}) {
  const cerrarRef = useRef<HTMLButtonElement>(null)
  const foto = fotos[indice]
  const hayAnterior = indice > 0
  const haySiguiente = indice < fotos.length - 1

  useEffect(() => {
    cerrarRef.current?.focus()
  }, [])

  useEffect(() => {
    function tecla(e: KeyboardEvent) {
      if (e.key === 'Escape') onCerrar()
      if (e.key === 'ArrowLeft' && hayAnterior) onCambiar(indice - 1)
      if (e.key === 'ArrowRight' && haySiguiente) onCambiar(indice + 1)
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [indice, hayAnterior, haySiguiente, onCambiar, onCerrar])

  if (!foto) return null
  const titulo = `${ANGULO_LABEL[foto.angulo]} · ${formatFecha(foto.creado_en)} ${formatHora(foto.creado_en)}`

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      className="fixed inset-0 z-50 flex items-center justify-center bg-gris-900/85 p-4"
      onClick={onCerrar}
    >
      <div className="flex max-h-full w-full max-w-3xl flex-col gap-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3 text-blanco">
          <p className="font-display text-lg font-semibold">{titulo}</p>
          <Button ref={cerrarRef} variant="icon" size="icon" onClick={onCerrar} aria-label="Cerrar">
            <X aria-hidden />
          </Button>
        </div>
        <div className="relative mx-auto aspect-[3/4] max-h-[75vh] w-auto overflow-hidden rounded-md bg-gris-700">
          <FotoImagen foto={foto} alt={titulo} className="object-contain" />
        </div>
        <div className="flex items-center justify-between">
          <Button variant="icon" size="icon" disabled={!hayAnterior} onClick={() => onCambiar(indice - 1)} aria-label="Foto anterior">
            <ChevronLeft aria-hidden />
          </Button>
          <p className="font-mono text-sm text-gris-100">
            {indice + 1} de {fotos.length}
          </p>
          <Button variant="icon" size="icon" disabled={!haySiguiente} onClick={() => onCambiar(indice + 1)} aria-label="Foto siguiente">
            <ChevronRight aria-hidden />
          </Button>
        </div>
      </div>
    </div>
  )
}
