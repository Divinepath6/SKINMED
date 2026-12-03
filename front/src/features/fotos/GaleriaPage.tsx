import { useCallback, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { Images, Plus } from 'lucide-react'
import { expedienteApi } from '@/features/expediente/api'
import { Breadcrumb } from '@/features/expediente/componentes/Breadcrumb'
import { Cargando, ErrorCarga } from '@/features/expediente/componentes/Estados'
import { PacienteHeader } from '@/features/expediente/componentes/PacienteHeader'
import { ExpedienteTabs } from '@/features/expediente/componentes/ExpedienteTabs'
import { fotosApi } from '@/features/fotos/api'
import type { Angulo, Fotografia, SesionFoto } from '@/features/fotos/tipos'
import { ANGULO_LABEL, ANGULOS } from '@/features/fotos/tipos'
import { SesionCard } from '@/features/fotos/componentes/SesionCard'
import { Miniatura } from '@/features/fotos/componentes/Miniatura'
import { VisorAmpliado } from '@/features/fotos/componentes/VisorAmpliado'
import { BadgeAutorizacion, motivoBloqueo } from '@/features/fotos/componentes/Autorizacion'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardTitle } from '@/components/ui/card'
import { PillGroup } from '@/components/ui/segmented'
import { useAsync } from '@/lib/useAsync'
import { formatFecha } from '@/lib/utils'

type Filtro = 'todos' | Angulo
const FILTROS: { value: Filtro; label: string }[] = [
  { value: 'todos', label: 'Todos los ángulos' },
  ...ANGULOS.map((a) => ({ value: a.valor as Filtro, label: a.label })),
]

/** Revaloración = sesión dentro de los 30 días siguientes a la anterior (se suele citar a los 15 días). */
const DIAS_REVALORACION = 30

/** Pestaña Fotos del expediente: sesiones de fotos del paciente (Evelyn Rendón). */
export function GaleriaPage() {
  const id = Number(useParams().id)
  const guardada = (useLocation().state as { guardada?: boolean } | null)?.guardada === true
  const [avisoVisible, setAvisoVisible] = useState(guardada)
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [abierta, setAbierta] = useState<number | null>(null)

  const estado = useAsync(
    () =>
      Promise.all([
        expedienteApi.paciente(id),
        fotosApi.sesiones(id),
        fotosApi.autorizacion(id),
        expedienteApi.consultas(id, 50),
      ]),
    [id],
  )

  const datos = estado.status === 'ok' ? estado.data : null

  // Más reciente primero, con su tipo y la consulta a la que pertenece.
  const sesiones = useMemo(() => {
    if (!datos) return []
    const [, lista, , consultas] = datos
    const motivoPorNota = new Map(consultas.items.map((c) => [c.nota.id, c.motivo]))
    const ascendente = [...lista].sort((a, b) => a.fecha.localeCompare(b.fecha))
    return ascendente
      .map((s, i) => {
        const anterior = ascendente[i - 1]
        const dias = anterior ? (Date.parse(s.fecha) - Date.parse(anterior.fecha)) / 86_400_000 : Infinity
        const tipo: 'Inicial' | 'Revaloración' = dias <= DIAS_REVALORACION ? 'Revaloración' : 'Inicial'
        const motivo = s.nota_id ? motivoPorNota.get(s.nota_id) : undefined
        const detalle = motivo
          ? `${tipo === 'Inicial' ? 'Antes del procedimiento' : 'Revaloración'} · ${motivo}`
          : tipo === 'Revaloración'
            ? `Revaloración · ${Math.round(dias)} días después de la sesión anterior`
            : 'Sesión sin consulta ligada'
        return { sesion: s, tipo, detalle }
      })
      .reverse()
  }, [datos])

  // Fotos visibles, en el mismo orden que se muestran (para anterior/siguiente en la vista ampliada).
  const visibles = useMemo<Fotografia[]>(
    () =>
      sesiones.flatMap(({ sesion }) =>
        ANGULOS.map((a) => sesion.fotografias.find((f) => f.angulo === a.valor)).filter(
          (f): f is Fotografia => Boolean(f) && (filtro === 'todos' || f!.angulo === filtro),
        ),
      ),
    [sesiones, filtro],
  )
  const abrir = useCallback((f: Fotografia) => setAbierta(visibles.findIndex((v) => v.id === f.id)), [visibles])
  const cerrar = useCallback(() => setAbierta(null), [])

  if (estado.status === 'loading') return <Cargando texto="Cargando fotos…" />
  if (estado.status === 'error') return <ErrorCarga error={estado.error} onReintentar={estado.recargar} />

  const [paciente, , autorizacion] = estado.data
  const totalFotos = sesiones.reduce((n, s) => n + s.sesion.fotografias.length, 0)
  const vacia = sesiones.length === 0

  return (
    <>
      <Breadcrumb items={[{ label: 'Pacientes', to: '/pacientes' }, { label: paciente.folio }]} />
      <PacienteHeader paciente={paciente} />
      <ExpedienteTabs pacienteId={id} />

      {avisoVisible && (
        <Callout
          tipo="exito"
          titulo="Sesión de fotos guardada"
          className="mt-6"
          accion={
            <Button variant="ghost" size="sm" onClick={() => setAvisoVisible(false)}>
              Cerrar
            </Button>
          }
        >
          Las 3 fotos quedaron registradas con folio, fecha y hora.
        </Callout>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold">Sesiones de fotos</h2>
          <p className="text-sm text-gris-500">
            {vacia
              ? 'Sin sesiones registradas'
              : `${sesiones.length} ${sesiones.length === 1 ? 'sesión' : 'sesiones'} · ${totalFotos} fotos · solo uso clínico`}
          </p>
        </div>
        <div className="flex gap-3">
          {!vacia && (
            <Button variant="outline" asChild>
              <Link to={`/pacientes/${id}/fotos/comparar`}>Comparar antes y después</Link>
            </Button>
          )}
          <Button asChild>
            <Link to={`/pacientes/${id}/fotos/captura`}>
              <Plus aria-hidden /> Tomar fotos
            </Link>
          </Button>
        </div>
      </div>

      {vacia ? (
        <Card className="mt-6 flex flex-col items-center gap-3 py-12 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-azul-50">
            <Images className="size-6 text-azul-600" aria-hidden />
          </div>
          <p className="font-display text-lg font-semibold">Aún no hay fotografías</p>
          <p className="max-w-sm text-sm text-gris-500">
            Toma las fotos de frente y de ambos perfiles después de que el paciente firme su consentimiento.
          </p>
          <Button asChild className="mt-2">
            <Link to={`/pacientes/${id}/fotos/captura`}>Tomar fotos</Link>
          </Button>
        </Card>
      ) : (
        <>
          <div className="mt-4">
            <PillGroup value={filtro} onChange={setFiltro} options={FILTROS} ariaLabel="Filtrar por ángulo" />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col gap-6">
              {filtro === 'todos' ? (
                sesiones.map(({ sesion, tipo, detalle }) => (
                  <SesionCard
                    key={sesion.id}
                    sesion={sesion}
                    tipo={tipo}
                    detalle={detalle}
                    folio={paciente.folio}
                    onAbrir={abrir}
                  />
                ))
              ) : (
                <AnguloEnElTiempo angulo={filtro} sesiones={sesiones.map((s) => s.sesion)} onAbrir={abrir} />
              )}
            </div>

            <div className="flex min-w-0 flex-col gap-6">
              <Card>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <CardTitle>Autorización de fotos</CardTitle>
                  <BadgeAutorizacion autorizacion={autorizacion} />
                </div>
                {autorizacion.estado === 'autorizada' ? (
                  <p className="text-sm text-gris-700">
                    Firmada el <span className="font-mono">{formatFecha(autorizacion.firmado_en)}</span>. Las
                    fotos son solo para uso clínico y no se usan con fines publicitarios.
                  </p>
                ) : (
                  <>
                    <p className="text-sm text-gris-700">{motivoBloqueo(autorizacion).texto}</p>
                    <Button variant="outline" asChild className="mt-4">
                      <Link to={`/captura/${id}/autorizacion-fotos`}>Firmar autorización en tablet</Link>
                    </Button>
                  </>
                )}
              </Card>

              <Card>
                <CardTitle className="mb-3">Próxima revaloración</CardTitle>
                {paciente.proxima_revaloracion ? (
                  <>
                    <p className="font-mono">{formatFecha(paciente.proxima_revaloracion)}</p>
                    <p className="mt-2 text-sm text-gris-700">
                      Toma los mismos 3 ángulos con la misma luz para poder comparar con la sesión anterior.
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-gris-500">Sin revaloración programada.</p>
                )}
              </Card>

              <Card>
                <CardTitle className="mb-3">Cómo comparar</CardTitle>
                <p className="text-sm text-gris-700">
                  Toca “Comparar” en una sesión para verla lado a lado con otra fecha del mismo ángulo. Para ver la
                  evolución de un solo ángulo, usa los filtros de arriba.
                </p>
              </Card>
            </div>
          </div>
        </>
      )}

      {abierta !== null && visibles[abierta] && (
        <VisorAmpliado fotos={visibles} indice={abierta} onCambiar={setAbierta} onCerrar={cerrar} />
      )}
    </>
  )
}

/** Con un ángulo filtrado: la misma vista en cada sesión, de la más reciente a la más antigua. */
function AnguloEnElTiempo({
  angulo,
  sesiones,
  onAbrir,
}: {
  angulo: Angulo
  sesiones: SesionFoto[]
  onAbrir: (f: Fotografia) => void
}) {
  const fotos = sesiones
    .map((s) => s.fotografias.find((f) => f.angulo === angulo))
    .filter((f): f is Fotografia => Boolean(f))
  return (
    <Card>
      <CardTitle className="mb-4">{ANGULO_LABEL[angulo]} en el tiempo</CardTitle>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {fotos.map((f) => (
          <Miniatura key={f.id} foto={f} etiqueta={formatFecha(f.creado_en)} onAbrir={() => onAbrir(f)} />
        ))}
      </div>
    </Card>
  )
}
