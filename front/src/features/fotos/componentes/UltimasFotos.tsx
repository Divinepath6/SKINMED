import { useState } from 'react'
import { Link } from 'react-router'
import { fotosApi } from '@/features/fotos/api'
import type { Fotografia } from '@/features/fotos/tipos'
import { ANGULOS } from '@/features/fotos/tipos'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { useAsync } from '@/lib/useAsync'
import { formatFecha } from '@/lib/utils'
import { Miniatura } from './Miniatura'
import { VisorAmpliado } from './VisorAmpliado'

const enlace = '-mr-2 inline-flex min-h-11 items-center px-2 text-sm font-semibold text-azul-600 hover:underline'

/**
 * Tarjeta "Fotos" del resumen del expediente: los 3 ángulos de la sesión más reciente.
 * Carga por su cuenta, así un error en fotos no impide ver el resto del expediente.
 */
export function UltimasFotos({ pacienteId }: { pacienteId: number }) {
  const estado = useAsync(() => fotosApi.sesiones(pacienteId), [pacienteId])
  const [abierta, setAbierta] = useState<number | null>(null)

  const ultima =
    estado.status === 'ok' ? [...estado.data].sort((a, b) => b.fecha.localeCompare(a.fecha))[0] : undefined
  const fotos = ultima
    ? ANGULOS.map((a) => ultima.fotografias.find((f) => f.angulo === a.valor)).filter((f): f is Fotografia =>
        Boolean(f),
      )
    : []

  return (
    <Card>
      <CardHeader>
        <CardTitle>{ultima ? `Fotos · ${formatFecha(ultima.fecha)}` : 'Fotos'}</CardTitle>
        {ultima && (
          <Link to={`/pacientes/${pacienteId}/fotos/comparar`} className={enlace}>
            Comparar
          </Link>
        )}
      </CardHeader>

      {estado.status === 'loading' && (
        <div className="grid grid-cols-3 gap-2" aria-label="Cargando fotos">
          {ANGULOS.map((a) => (
            <div key={a.valor} className="aspect-[3/4] animate-pulse rounded-md bg-rosa-50" />
          ))}
        </div>
      )}

      {estado.status === 'error' && (
        <p className="text-sm text-gris-500">
          No se pudieron cargar las fotos.{' '}
          <button type="button" onClick={estado.recargar} className="font-semibold text-azul-600 hover:underline">
            Reintentar
          </button>
        </p>
      )}

      {estado.status === 'ok' &&
        (ultima ? (
          <>
            <div className="grid grid-cols-3 gap-2">
              {fotos.map((f, i) => (
                <Miniatura key={f.id} foto={f} onAbrir={() => setAbierta(i)} />
              ))}
            </div>
            <Link to={`/pacientes/${pacienteId}/fotos`} className={`${enlace} mt-1`}>
              Ver todas las sesiones ({estado.data.length})
            </Link>
          </>
        ) : (
          <p className="text-sm text-gris-500">
            Aún no hay fotos.{' '}
            <Link to={`/pacientes/${pacienteId}/fotos/captura`} className="font-semibold text-azul-600 hover:underline">
              Tomar fotos
            </Link>
          </p>
        ))}

      {abierta !== null && (
        <VisorAmpliado fotos={fotos} indice={abierta} onCambiar={setAbierta} onCerrar={() => setAbierta(null)} />
      )}
    </Card>
  )
}
