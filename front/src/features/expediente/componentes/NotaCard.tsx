import { Lock } from 'lucide-react'
import type { Consulta } from '@/features/expediente/tipos'
import { Badge } from '@/components/ui/badge'
import { formatFecha, formatHora } from '@/lib/utils'

/** Tarjeta de nota de solo lectura (las notas son inmutables, NOM-004) */
export function NotaCard({ consulta, compacta = false }: { consulta: Consulta; compacta?: boolean }) {
  const { nota } = consulta
  return (
    <article className="rounded-md border border-gris-100 p-4">
      <header className="flex flex-wrap items-start justify-between gap-2 border-b border-gris-100 pb-3">
        <div>
          <h3 className="font-display font-semibold">{consulta.motivo}</h3>
          <p className="font-mono text-sm text-gris-700">
            {formatFecha(consulta.fecha_hora)} · {formatHora(consulta.fecha_hora)}
          </p>
        </div>
        <Badge>
          <Lock className="size-3" aria-hidden /> Solo lectura
        </Badge>
      </header>
      <p className={compacta ? 'mt-3 line-clamp-4 text-sm leading-relaxed' : 'mt-3 text-sm leading-relaxed'}>
        {nota.texto}
      </p>
      {nota.corrige_a_nota_id && (
        <p className="mt-2 text-xs text-aviso">Corrige la nota #{nota.corrige_a_nota_id}</p>
      )}
      <p className="mt-3 text-sm text-gris-700">
        {nota.medico.nombre} · Céd. <span className="font-mono">{nota.medico.cedula_profesional}</span>
      </p>
    </article>
  )
}
