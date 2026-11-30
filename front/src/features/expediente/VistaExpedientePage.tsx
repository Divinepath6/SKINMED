import { Link, useParams } from 'react-router'
import { Camera } from 'lucide-react'
import { expedienteApi } from '@/features/expediente/api'
import { useAsync } from '@/lib/useAsync'
import { Breadcrumb } from '@/features/expediente/componentes/Breadcrumb'
import { Cargando, ErrorCarga } from '@/features/expediente/componentes/Estados'
import { PacienteHeader } from '@/features/expediente/componentes/PacienteHeader'
import { ExpedienteTabs } from '@/features/expediente/componentes/ExpedienteTabs'
import { NotaCard } from '@/features/expediente/componentes/NotaCard'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { diasHasta, formatFecha } from '@/lib/utils'
import type { Consulta, Unidad } from '@/features/expediente/tipos'

const UNIDAD: Record<Unidad, string> = { U: 'U', ml: 'ml', sesion: 'sesión' }
const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']

/** "hoy", "mañana", "en 12 días", "hace 3 días" */
function textoDias(n: number): string {
  if (n === 0) return 'hoy'
  if (n === 1) return 'mañana'
  return n > 0 ? `en ${n} días` : `hace ${-n} días`
}

export function VistaExpedientePage() {
  const id = Number(useParams().id)
  const estado = useAsync(
    () =>
      Promise.all([
        expedienteApi.paciente(id),
        expedienteApi.consultas(id, 5),
        expedienteApi.consentimientos(id),
      ]),
    [id],
  )

  if (estado.status === 'loading') return <Cargando />
  if (estado.status === 'error') return <ErrorCarga error={estado.error} onReintentar={estado.recargar} />

  const [paciente, consultas, consentimientos] = estado.data
  const ultima: Consulta | undefined = consultas.items[0]
  const procedimientos = consultas.items.flatMap((c) =>
    c.procedimientos.map((p) => ({ ...p, fecha: c.fecha_hora })),
  )

  return (
    <>
      <Breadcrumb items={[{ label: 'Pacientes', to: '/pacientes' }, { label: paciente.folio }]} />
      <PacienteHeader paciente={paciente} />
      <ExpedienteTabs pacienteId={id} />

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Última consulta</CardTitle>
              <span className="text-sm text-gris-500">{consultas.total} en total</span>
            </CardHeader>
            {ultima ? (
              <NotaCard consulta={ultima} />
            ) : (
              <p className="text-sm text-gris-500">Sin consultas registradas.</p>
            )}
            <p className="mt-3 text-xs text-gris-500">
              Las notas no se editan. Para corregir, registra una nota nueva.
            </p>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Procedimientos recientes</CardTitle>
            </CardHeader>
            <div className="overflow-x-auto rounded-md border border-gris-100">
              <table className="w-full min-w-[420px] text-left text-sm">
                <thead className="bg-gris-50 text-xs font-semibold uppercase tracking-wide text-gris-700">
                  <tr>
                    <th className="px-4 py-3">Fecha</th>
                    <th className="px-4 py-3">Procedimiento</th>
                    <th className="px-4 py-3">Zona</th>
                    <th className="px-4 py-3 text-right">Cantidad</th>
                  </tr>
                </thead>
                <tbody>
                  {procedimientos.map((p) => (
                    <tr key={p.id} className="border-t border-gris-100">
                      <td className="px-4 py-3 font-mono">{formatFecha(p.fecha)}</td>
                      <td className="px-4 py-3">{p.nombre}</td>
                      <td className="px-4 py-3">{p.zona}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-mono">
                        {p.cantidad} {UNIDAD[p.unidad]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardTitle className="mb-4">Próxima cita</CardTitle>
            {paciente.proxima_revaloracion ? (
              <div className="flex items-center gap-4">
                <div className="w-14 overflow-hidden rounded-md border border-gris-100 text-center">
                  <p className="bg-rosa-700 py-0.5 text-xs font-semibold text-blanco">
                    {MESES[Number(paciente.proxima_revaloracion.slice(5, 7)) - 1]}
                  </p>
                  <p className="py-1 font-display text-2xl font-bold">
                    {paciente.proxima_revaloracion.slice(8, 10)}
                  </p>
                </div>
                <div>
                  <p className="font-display font-semibold">Revaloración</p>
                  <p className="text-sm text-gris-700">
                    {formatFecha(paciente.proxima_revaloracion)} ·{' '}
                    {textoDias(diasHasta(paciente.proxima_revaloracion))}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gris-500">Sin cita programada.</p>
            )}
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Fotos</CardTitle>
              <Link
                to={`/pacientes/${id}/fotos/comparar`}
                className="-mr-2 inline-flex min-h-11 items-center px-2 text-sm font-semibold text-azul-600 hover:underline"
              >
                Comparar
              </Link>
            </CardHeader>
            <div className="grid grid-cols-3 gap-2">
              {['Frente', 'Perfil der.', 'Perfil izq.'].map((a) => (
                <div
                  key={a}
                  className="relative flex aspect-[3/4] items-center justify-center rounded-md bg-rosa-50"
                >
                  <Camera className="size-6 text-rosa-500" aria-hidden />
                  <span className="absolute bottom-1.5 left-1.5 rounded bg-gris-900/80 px-1.5 py-0.5 font-mono text-[11px] text-blanco">
                    {a}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-gris-500">Se llena con el servicio de Galería de fotos.</p>
          </Card>

          <Card>
            <CardTitle className="mb-2">Consentimientos</CardTitle>
            <ul>
              {consentimientos.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center justify-between border-b border-gris-100 py-3 text-sm last:border-0"
                >
                  {c.nombre}
                  <Badge variant="exito">Firmado</Badge>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  )
}
