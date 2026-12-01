import { Link } from 'react-router'
import type { Fotografia, SesionFoto } from '@/features/fotos/tipos'
import { ANGULOS } from '@/features/fotos/tipos'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { formatFecha, formatHora } from '@/lib/utils'
import { Miniatura } from './Miniatura'

/** Tarjeta de una sesión de fotos con sus 3 ángulos (guía: componente "Sesión de fotos"). */
export function SesionCard({
  sesion,
  tipo,
  detalle,
  folio,
  onAbrir,
}: {
  sesion: SesionFoto
  tipo: 'Inicial' | 'Revaloración'
  detalle: string
  folio: string
  onAbrir: (foto: Fotografia) => void
}) {
  const fotos = ANGULOS.map((a) => sesion.fotografias.find((f) => f.angulo === a.valor)).filter(
    (f): f is Fotografia => Boolean(f),
  )
  return (
    <Card>
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-xl font-semibold">
            {formatFecha(sesion.fecha)} · {formatHora(sesion.fecha)}
          </h3>
          <p className="mt-1 text-sm text-gris-500">{detalle}</p>
        </div>
        <Badge className="shrink-0 bg-rosa-50 uppercase tracking-wide text-rosa-700">{tipo}</Badge>
      </header>

      <div className="mt-4 grid grid-cols-3 gap-3">
        {fotos.map((f) => (
          <Miniatura key={f.id} foto={f} onAbrir={() => onAbrir(f)} />
        ))}
      </div>

      <footer className="mt-3 flex items-center justify-between gap-3">
        <p className="text-sm text-gris-500">
          Folio <span className="font-mono">{folio}</span> · {fotos.length} de 3 ángulos
        </p>
        <Link
          to={`/pacientes/${sesion.paciente_id}/fotos/comparar?sesion=${sesion.id}`}
          className="-mr-2 inline-flex min-h-11 items-center px-2 text-sm font-semibold text-azul-600 hover:underline"
        >
          Comparar
        </Link>
      </footer>
    </Card>
  )
}
