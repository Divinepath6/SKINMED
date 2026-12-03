import type { Fotografia } from '@/features/fotos/tipos'
import { ANGULO_CORTO, ANGULO_LABEL } from '@/features/fotos/tipos'
import { FotoImagen } from './FotoImagen'

/** Miniatura de foto con su ángulo (guía: componente "Miniatura de foto"). Al tocarla se amplía. */
export function Miniatura({
  foto,
  etiqueta,
  onAbrir,
}: {
  foto: Fotografia
  /** Texto de la etiqueta; por defecto, el ángulo */
  etiqueta?: string
  onAbrir: () => void
}) {
  return (
    <button
      type="button"
      onClick={onAbrir}
      aria-label={`Ampliar foto: ${ANGULO_LABEL[foto.angulo]}${etiqueta ? `, ${etiqueta}` : ''}`}
      className="group relative aspect-[3/4] overflow-hidden rounded-sm bg-rosa-50 transition-shadow hover:ring-2 hover:ring-azul-300"
    >
      <FotoImagen foto={foto} alt={ANGULO_LABEL[foto.angulo]} />
      <span className="absolute bottom-2 left-2 rounded bg-gris-900/75 px-1.5 py-0.5 font-mono text-[11px] text-blanco">
        {etiqueta ?? ANGULO_CORTO[foto.angulo]}
      </span>
    </button>
  )
}
