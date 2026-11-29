import { useMemo, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Plus, X } from 'lucide-react'
import { expedienteApi, mensajeDeError } from '@/features/expediente/api'
import { useAsync } from '@/lib/useAsync'
import { Breadcrumb } from '@/features/expediente/componentes/Breadcrumb'
import { Cargando, ErrorCarga } from '@/features/expediente/componentes/Estados'
import { PacienteHeader } from '@/features/expediente/componentes/PacienteHeader'
import { NotaCard } from '@/features/expediente/componentes/NotaCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Field } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { numeroValido, parseDecimal, sumarDias } from '@/lib/utils'
import type { Consentimiento, ConsultaInput, TipoProcedimiento, Unidad } from '@/features/expediente/tipos'

const CATALOGO: Record<TipoProcedimiento, { nombre: string; unidad: Unidad }> = {
  botox: { nombre: 'Toxina botulínica', unidad: 'U' },
  relleno: { nombre: 'Ácido hialurónico', unidad: 'ml' },
  laser: { nombre: 'Láser fraccionado', unidad: 'sesion' },
  otro: { nombre: 'Otro', unidad: 'sesion' },
}

interface FilaProc {
  key: number
  tipo: TipoProcedimiento
  zona: string
  producto: string
  cantidad: string
}

const selectCls =
  'h-11 w-full rounded-md border border-gris-300 bg-blanco px-3 text-sm focus:border-azul-600 focus:outline-none focus:ring-2 focus:ring-azul-100'

interface Borrador {
  motivo: string
  signos: { ta: string; fc: string; peso: string; temp: string }
  texto: string
  diagnostico: string
  indicaciones: string
  procs: FilaProc[]
  revaloracion: string
}

/** Borrador local de la nota (por paciente) para no perder lo escrito al ir a firmar en la tablet. */
const claveBorrador = (id: number) => `skinmed:borrador-consulta:${id}`
function leerBorrador(id: number): Borrador | null {
  try {
    const t = sessionStorage.getItem(claveBorrador(id))
    return t ? (JSON.parse(t) as Borrador) : null
  } catch {
    return null
  }
}
function escribirBorrador(id: number, b: Borrador | null) {
  try {
    if (b) sessionStorage.setItem(claveBorrador(id), JSON.stringify(b))
    else sessionStorage.removeItem(claveBorrador(id))
  } catch {
    /* sin almacenamiento disponible: el borrador simplemente no se conserva */
  }
}

const SIGNOS_NUM = [
  { clave: 'fc', label: 'frecuencia cardiaca' },
  { clave: 'peso', label: 'peso' },
  { clave: 'temp', label: 'temperatura' },
] as const

export function NuevaConsultaPage() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const datos = useAsync(
    () =>
      Promise.all([
        expedienteApi.paciente(id),
        expedienteApi.consultas(id, 1),
        expedienteApi.consentimientos(id),
        expedienteApi.medicoActual(),
      ]),
    [id],
  )

  const ahora = useMemo(() => new Date(), [])
  const [borrador] = useState(() => leerBorrador(id))
  const [motivo, setMotivo] = useState(borrador?.motivo ?? '')
  const [signos, setSignos] = useState(borrador?.signos ?? { ta: '', fc: '', peso: '', temp: '' })
  const [texto, setTexto] = useState(borrador?.texto ?? '')
  const [diagnostico, setDiagnostico] = useState(borrador?.diagnostico ?? '')
  const [indicaciones, setIndicaciones] = useState(borrador?.indicaciones ?? '')
  const [procs, setProcs] = useState<FilaProc[]>(
    borrador?.procs ?? [{ key: 1, tipo: 'botox', zona: '', producto: '', cantidad: '' }],
  )
  const [revaloracion, setRevaloracion] = useState(borrador?.revaloracion ?? sumarDias(ahora, 15))
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [intentado, setIntentado] = useState(false)

  if (datos.status === 'loading') return <Cargando />
  if (datos.status === 'error') return <ErrorCarga error={datos.error} onReintentar={datos.recargar} />
  const [paciente, anteriores, consentimientos, medico] = datos.data

  const consentimientoDe = (tipo: TipoProcedimiento): Consentimiento | undefined =>
    consentimientos.find((c) => c.tratamiento === tipo)

  const actualizar = (key: number, cambio: Partial<FilaProc>) =>
    setProcs((ps) => ps.map((p) => (p.key === key ? { ...p, ...cambio } : p)))

  const sinConsentimiento = procs.filter((p) => !consentimientoDe(p.tipo))
  const procsIncompletos = procs.some((p) => !p.zona.trim() || !((parseDecimal(p.cantidad) ?? 0) > 0))
  const signosInvalidos = SIGNOS_NUM.filter((s) => !numeroValido(signos[s.clave]))
  const valido =
    motivo.trim() !== '' &&
    texto.trim() !== '' &&
    !procsIncompletos &&
    sinConsentimiento.length === 0 &&
    signosInvalidos.length === 0

  const irAFirmar = () => {
    escribirBorrador(id, { motivo, signos, texto, diagnostico, indicaciones, procs, revaloracion })
    navigate(`/pacientes/${id}/consentimientos`)
  }
  const cancelar = () => {
    escribirBorrador(id, null)
    navigate(`/pacientes/${id}`)
  }

  async function guardar(e: FormEvent) {
    e.preventDefault()
    setIntentado(true)
    if (!valido) return
    const num = parseDecimal
    const body: ConsultaInput = {
      motivo: motivo.trim(),
      nota: {
        texto: texto.trim(),
        diagnostico: diagnostico.trim() || null,
        indicaciones: indicaciones.trim() || null,
        signos_vitales: {
          tension_arterial: signos.ta || null,
          frecuencia_cardiaca: num(signos.fc),
          peso_kg: num(signos.peso),
          temperatura_c: num(signos.temp),
        },
      },
      procedimientos: procs.map((p) => ({
        tipo: p.tipo,
        nombre: CATALOGO[p.tipo].nombre,
        zona: p.zona.trim(),
        producto: p.producto.trim(),
        lote: null,
        cantidad: parseDecimal(p.cantidad)!,
        unidad: CATALOGO[p.tipo].unidad,
        observaciones: null,
        consentimiento_id: consentimientoDe(p.tipo)!.id,
      })),
      proxima_revaloracion: revaloracion || null,
    }
    setEnviando(true)
    setError(null)
    try {
      await expedienteApi.crearConsulta(id, body)
      escribirBorrador(id, null)
      navigate(`/pacientes/${id}`)
    } catch (err) {
      setError(mensajeDeError(err, 'No se pudo guardar la nota. Intenta de nuevo.'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <Breadcrumb
        items={[
          { label: 'Pacientes', to: '/pacientes' },
          { label: paciente.folio, to: `/pacientes/${id}` },
          { label: 'Nueva consulta' },
        ]}
      />
      <h1 className="mb-5 text-[28px] font-bold">Nueva consulta</h1>
      <PacienteHeader paciente={paciente} acciones={false} />

      <form
        onSubmit={guardar}
        noValidate
        className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"
      >
        <div className="flex min-w-0 flex-col gap-6">
          {borrador && (
            <Callout tipo="info" titulo="Recuperamos lo que llevabas escrito">
              Se guardó al ir a firmar el consentimiento. Revísalo antes de guardar la nota.
            </Callout>
          )}
          <Callout tipo="info" titulo="La nota se guarda una sola vez">
            Después no se puede editar ni borrar. Si hay un error, registra una nota de corrección.
          </Callout>

          <Card>
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
              <Field label="Fecha">
                <Input readOnly value={ahora.toLocaleDateString('es-MX')} className="font-mono" />
              </Field>
              <Field label="Hora">
                <Input
                  readOnly
                  value={ahora.toLocaleTimeString('es-MX', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                  })}
                  className="font-mono"
                />
              </Field>
              <Field label="Médico">
                <Input readOnly value={medico.nombre} />
              </Field>
              <Field label="Cédula">
                <Input readOnly value={medico.cedula_profesional} className="font-mono" />
              </Field>
            </div>
            <p className="mt-3 text-xs text-gris-500">Se llenan solos con la sesión del médico (NOM-004).</p>
          </Card>

          <Card>
            <CardTitle className="mb-4">Motivo y signos vitales</CardTitle>
            <Field label="Motivo de consulta" htmlFor="motivo" requerido>
              <Input
                id="motivo"
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                invalid={intentado && !motivo.trim()}
              />
            </Field>
            <div className="mt-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
              <Field label="Tensión arterial">
                <Input
                  unidad="mmHg"
                  placeholder="120/80"
                  value={signos.ta}
                  onChange={(e) => setSignos({ ...signos, ta: e.target.value })}
                />
              </Field>
              <Field label="Frec. cardiaca">
                <Input
                  unidad="lpm"
                  inputMode="numeric"
                  value={signos.fc}
                  invalid={!numeroValido(signos.fc)}
                  onChange={(e) => setSignos({ ...signos, fc: e.target.value })}
                />
              </Field>
              <Field label="Peso">
                <Input
                  unidad="kg"
                  inputMode="decimal"
                  value={signos.peso}
                  invalid={!numeroValido(signos.peso)}
                  onChange={(e) => setSignos({ ...signos, peso: e.target.value })}
                />
              </Field>
              <Field label="Temperatura">
                <Input
                  unidad="°C"
                  inputMode="decimal"
                  value={signos.temp}
                  invalid={!numeroValido(signos.temp)}
                  onChange={(e) => setSignos({ ...signos, temp: e.target.value })}
                />
              </Field>
            </div>
            {signosInvalidos.length > 0 && (
              <p className="mt-2 text-sm text-error">
                Revisa {signosInvalidos.map((x) => x.label).join(', ')}: escribe solo el número (ej. 61.5).
              </p>
            )}
          </Card>

          <Card>
            <CardTitle className="mb-4">Nota de evolución</CardTitle>
            <Field label="Evolución y exploración" htmlFor="texto" requerido>
              <Textarea
                id="texto"
                rows={4}
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                aria-invalid={intentado && !texto.trim()}
                className="aria-invalid:border-error"
              />
            </Field>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Field label="Diagnóstico">
                <Input value={diagnostico} onChange={(e) => setDiagnostico(e.target.value)} />
              </Field>
              <Field label="Indicaciones">
                <Input value={indicaciones} onChange={(e) => setIndicaciones(e.target.value)} />
              </Field>
            </div>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Procedimientos</CardTitle>
              <span className="text-sm text-gris-700">{procs.length} en esta consulta</span>
            </CardHeader>
            <div className="flex flex-col gap-4">
              {procs.map((p, i) => {
                const firmado = Boolean(consentimientoDe(p.tipo))
                return (
                  <fieldset key={p.key} className="rounded-md border border-gris-100 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <legend className="text-xs font-semibold uppercase tracking-wide text-gris-700">
                        Procedimiento {i + 1}
                      </legend>
                      {firmado ? (
                        <Badge variant="exito">Consentimiento firmado</Badge>
                      ) : (
                        <Badge variant="aviso">Sin consentimiento</Badge>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3 xl:grid-cols-[1.2fr_1.2fr_1fr_0.9fr_auto] xl:items-end">
                      <Field label="Procedimiento" requerido>
                        <select
                          className={selectCls}
                          value={p.tipo}
                          onChange={(e) => actualizar(p.key, { tipo: e.target.value as TipoProcedimiento })}
                        >
                          {Object.entries(CATALOGO).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v.nombre}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Zona tratada" requerido>
                        <Input
                          value={p.zona}
                          onChange={(e) => actualizar(p.key, { zona: e.target.value })}
                          invalid={intentado && !p.zona.trim()}
                        />
                      </Field>
                      <Field label="Producto">
                        <Input
                          value={p.producto}
                          onChange={(e) => actualizar(p.key, { producto: e.target.value })}
                        />
                      </Field>
                      <Field label="Cantidad" requerido>
                        <Input
                          unidad={CATALOGO[p.tipo].unidad === 'sesion' ? 'ses.' : CATALOGO[p.tipo].unidad}
                          inputMode="decimal"
                          value={p.cantidad}
                          onChange={(e) => actualizar(p.key, { cantidad: e.target.value })}
                          invalid={intentado && !((parseDecimal(p.cantidad) ?? 0) > 0)}
                        />
                      </Field>
                      <Button
                        type="button"
                        variant="icon"
                        size="icon"
                        aria-label={`Quitar procedimiento ${i + 1}`}
                        disabled={procs.length === 1}
                        onClick={() => setProcs((ps) => ps.filter((x) => x.key !== p.key))}
                      >
                        <X />
                      </Button>
                    </div>
                  </fieldset>
                )
              })}
              {sinConsentimiento.map((p) => (
                <Callout
                  key={p.key}
                  tipo="aviso"
                  titulo={`${CATALOGO[p.tipo].nombre} sin consentimiento`}
                  accion={
                    <Button type="button" variant="ghost" size="sm" onClick={irAFirmar}>
                      Firmar en tablet
                    </Button>
                  }
                >
                  No se puede registrar hasta que el paciente firme en la tablet.
                </Callout>
              ))}
              <Button
                type="button"
                variant="ghost"
                className="self-start"
                onClick={() =>
                  setProcs((ps) => [
                    ...ps,
                    {
                      key: Math.max(...ps.map((x) => x.key)) + 1,
                      tipo: 'relleno',
                      zona: '',
                      producto: '',
                      cantidad: '',
                    },
                  ])
                }
              >
                <Plus /> Agregar procedimiento
              </Button>
            </div>
          </Card>

          <Card>
            <CardTitle className="mb-4">Revaloración</CardTitle>
            <Field label="Fecha" ayuda="Sugerida a 15 días." className="max-w-xs">
              <Input
                type="date"
                value={revaloracion}
                onChange={(e) => setRevaloracion(e.target.value)}
                className="font-mono text-rosa-700"
              />
            </Field>
          </Card>

          {error && (
            <Callout tipo="aviso" titulo="No se guardó la nota">
              {error}
            </Callout>
          )}

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={cancelar}>
              Cancelar
            </Button>
            <Button type="submit" disabled={enviando}>
              {enviando ? 'Guardando…' : 'Guardar nota'}
            </Button>
          </div>
        </div>

        <aside className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardTitle className="mb-4">Consulta anterior</CardTitle>
            {anteriores.items[0] ? (
              <NotaCard consulta={anteriores.items[0]} compacta />
            ) : (
              <p className="text-sm text-gris-500">Primera consulta.</p>
            )}
          </Card>
        </aside>
      </form>
    </>
  )
}
