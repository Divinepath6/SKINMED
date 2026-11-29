import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { expedienteApi, mensajeDeError } from '@/features/expediente/api'
import { useAsync } from '@/lib/useAsync'
import { Breadcrumb } from '@/features/expediente/componentes/Breadcrumb'
import { Cargando, ErrorCarga } from '@/features/expediente/componentes/Estados'
import { PacienteHeader } from '@/features/expediente/componentes/PacienteHeader'
import { ExpedienteTabs } from '@/features/expediente/componentes/ExpedienteTabs'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Field } from '@/components/ui/label'
import { PillGroup, Segmented } from '@/components/ui/segmented'
import { Textarea } from '@/components/ui/textarea'
import { cn, formatFecha, parseDecimal } from '@/lib/utils'
import { errorDeRango } from '@/features/expediente/rangos'
import type {
  Antecedente,
  ExploracionFisica,
  Fototipo,
  HistoriaClinicaInput,
  Pronostico,
  TipoPiel,
} from '@/features/expediente/tipos'

type GrupoAntecedentes = 'heredofamiliares' | 'personales_patologicos' | 'no_patologicos'
const SI_NO = [
  { value: 'si' as const, label: 'Sí' },
  { value: 'no' as const, label: 'No' },
]
const FOTOTIPOS: Fototipo[] = ['I', 'II', 'III', 'IV', 'V', 'VI']
const PIELES: { value: TipoPiel; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'seca', label: 'Seca' },
  { value: 'grasa', label: 'Grasa' },
  { value: 'mixta', label: 'Mixta' },
  { value: 'sensible', label: 'Sensible' },
]

/** Campos numéricos de la exploración: se editan como texto y se convierten al guardar. */
type CampoNum = 'frecuencia_cardiaca' | 'frecuencia_respiratoria' | 'temperatura_c' | 'peso_kg' | 'talla_m'
const CAMPOS_NUM: { clave: CampoNum; label: string; unidad: string; entero?: boolean }[] = [
  { clave: 'frecuencia_cardiaca', label: 'Frec. cardiaca', unidad: 'lpm', entero: true },
  { clave: 'frecuencia_respiratoria', label: 'Frec. respiratoria', unidad: 'rpm', entero: true },
  { clave: 'temperatura_c', label: 'Temperatura', unidad: '°C' },
  { clave: 'peso_kg', label: 'Peso', unidad: 'kg' },
  { clave: 'talla_m', label: 'Talla', unidad: 'm' },
]
const textosNum = (e: ExploracionFisica) =>
  Object.fromEntries(
    CAMPOS_NUM.map((c) => [c.clave, e[c.clave] === null ? '' : String(e[c.clave])]),
  ) as Record<CampoNum, string>

const siNo = (v: boolean | null) => (v === null ? null : v ? 'si' : 'no')

function ListaAntecedentes({
  items,
  onChange,
  alergiasEncabezado,
}: {
  items: Antecedente[]
  onChange: (i: number, a: Antecedente) => void
  /** Alergias registradas del paciente (las que muestra el encabezado), para cotejar. */
  alergiasEncabezado?: string
}) {
  return (
    <div className="divide-y divide-gris-100">
      {items.map((a, i) => (
        <div key={a.clave} className="py-3 first:pt-0 last:pb-0">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold">{a.etiqueta}</span>
            <Segmented
              ariaLabel={a.etiqueta}
              options={SI_NO}
              value={siNo(a.presente)}
              onChange={(v) =>
                onChange(i, { ...a, presente: v === 'si', detalle: v === 'si' ? a.detalle : null })
              }
            />
          </div>
          {a.presente && (
            <Input
              aria-label={`Detalle de ${a.etiqueta}`}
              placeholder="Especifica"
              value={a.detalle ?? ''}
              className={cn('mt-2', a.clave === 'alergias' && 'border-error')}
              onChange={(e) => onChange(i, { ...a, detalle: e.target.value })}
            />
          )}
          {a.clave === 'alergias' && a.presente && (
            <p className="mt-1 text-xs text-gris-700">
              Registradas en el expediente: {alergiasEncabezado || 'ninguna'}. Verifica que coincidan.
            </p>
          )}
        </div>
      ))}
    </div>
  )
}

export function HistoriaClinicaPage() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const datos = useAsync(
    () => Promise.all([expedienteApi.paciente(id), expedienteApi.historiaClinica(id)]),
    [id],
  )
  const [form, setForm] = useState<HistoriaClinicaInput | null>(null)
  const [estado, setEstado] = useState<{ tipo: 'idle' | 'guardando' | 'ok' | 'error'; msg?: string }>({
    tipo: 'idle',
  })
  const [intentado, setIntentado] = useState(false)
  const [nums, setNums] = useState<Record<CampoNum, string> | null>(null)

  // Depende de `historia` (referencia estable), no de `datos`: así el formulario se llena una sola vez
  // por carga y lo que escribe el médico no se sobrescribe.
  const historia = datos.status === 'ok' ? datos.data[1] : null
  useEffect(() => {
    if (historia) {
      const h = historia
      setNums(textosNum(h.exploracion_fisica))
      setForm({
        heredofamiliares: h.heredofamiliares,
        personales_patologicos: h.personales_patologicos,
        no_patologicos: h.no_patologicos,
        gineco_obstetricos: h.gineco_obstetricos,
        exploracion_fisica: h.exploracion_fisica,
        diagnostico: h.diagnostico,
        plan_tratamiento: h.plan_tratamiento,
        pronostico: h.pronostico,
      })
    }
  }, [historia])

  if (datos.status === 'loading' || (datos.status === 'ok' && (!form || !nums)))
    return <Cargando texto="Cargando historia clínica…" />
  if (datos.status === 'error') return <ErrorCarga error={datos.error} onReintentar={datos.recargar} />
  const [paciente] = datos.data
  const h = historia!
  const f = form!
  const n = nums!

  const setGrupo = (g: GrupoAntecedentes) => (i: number, a: Antecedente) =>
    setForm({ ...f, [g]: f[g].map((x, j) => (j === i ? a : x)) })
  const setExp = (cambio: Partial<ExploracionFisica>) =>
    setForm({ ...f, exploracion_fisica: { ...f.exploracion_fisica, ...cambio } })
  const numInvalidos = CAMPOS_NUM.filter((c) => errorDeRango(c.clave, n[c.clave]) !== null)
  const peso_kg = parseDecimal(n.peso_kg)
  const talla_m = parseDecimal(n.talla_m)
  const imc =
    peso_kg && talla_m && Number.isFinite(peso_kg) && Number.isFinite(talla_m)
      ? (peso_kg / (talla_m * talla_m)).toFixed(1)
      : ''
  const faltantes =
    !f.diagnostico.trim() ||
    !f.plan_tratamiento.trim() ||
    !f.exploracion_fisica.descripcion.trim() ||
    numInvalidos.length > 0

  async function guardar(e: FormEvent) {
    e.preventDefault()
    setIntentado(true)
    if (faltantes) return
    setEstado({ tipo: 'guardando' })
    try {
      const exploracion_fisica = { ...f.exploracion_fisica }
      for (const c of CAMPOS_NUM) exploracion_fisica[c.clave] = parseDecimal(n[c.clave])
      await expedienteApi.guardarHistoriaClinica(id, { ...f, exploracion_fisica })
      setEstado({ tipo: 'ok' })
    } catch (err) {
      setEstado({ tipo: 'error', msg: mensajeDeError(err, 'No se pudo guardar.') })
    }
  }

  return (
    <>
      <Breadcrumb
        items={[
          { label: 'Pacientes', to: '/pacientes' },
          { label: paciente.folio, to: `/pacientes/${id}` },
          { label: 'Historia clínica' },
        ]}
      />
      <PacienteHeader paciente={paciente} />
      <ExpedienteTabs pacienteId={id} />

      {h.capturada_por_paciente_en && (
        <Callout
          tipo="exito"
          className="mt-4"
          titulo={`Capturada por el paciente en tablet el ${formatFecha(h.capturada_por_paciente_en)}`}
        >
          Revisada por {h.actualizado_por.nombre}. Cada cambio queda en la bitácora.
        </Callout>
      )}

      <form onSubmit={guardar} noValidate className="mt-4">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-6">
            <Card>
              <CardTitle className="mb-4">Antecedentes heredofamiliares</CardTitle>
              <ListaAntecedentes items={f.heredofamiliares} onChange={setGrupo('heredofamiliares')} />
            </Card>
            <Card>
              <CardTitle className="mb-4">Antecedentes personales patológicos</CardTitle>
              <ListaAntecedentes
                items={f.personales_patologicos}
                onChange={setGrupo('personales_patologicos')}
                alergiasEncabezado={paciente.alergias.map((a) => a.sustancia).join(', ')}
              />
            </Card>
            <Card>
              <CardTitle className="mb-4">Antecedentes no patológicos</CardTitle>
              <ListaAntecedentes items={f.no_patologicos} onChange={setGrupo('no_patologicos')} />
            </Card>
            {f.gineco_obstetricos && (
              <Card>
                <CardTitle className="mb-4">Gineco-obstétricos</CardTitle>
                <div className="flex flex-wrap gap-6">
                  <Field label="Última menstruación">
                    <Input
                      type="date"
                      className="font-mono"
                      value={f.gineco_obstetricos.fecha_ultima_menstruacion ?? ''}
                      onChange={(e) =>
                        setForm({
                          ...f,
                          gineco_obstetricos: {
                            ...f.gineco_obstetricos!,
                            fecha_ultima_menstruacion: e.target.value || null,
                          },
                        })
                      }
                    />
                  </Field>
                  <Field label="Embarazo actual">
                    <Segmented
                      ariaLabel="Embarazo actual"
                      options={SI_NO}
                      value={siNo(f.gineco_obstetricos.embarazo_actual)}
                      onChange={(v) =>
                        setForm({
                          ...f,
                          gineco_obstetricos: { ...f.gineco_obstetricos!, embarazo_actual: v === 'si' },
                        })
                      }
                    />
                  </Field>
                  <Field label="Lactancia">
                    <Segmented
                      ariaLabel="Lactancia"
                      options={SI_NO}
                      value={siNo(f.gineco_obstetricos.lactancia)}
                      onChange={(v) =>
                        setForm({
                          ...f,
                          gineco_obstetricos: { ...f.gineco_obstetricos!, lactancia: v === 'si' },
                        })
                      }
                    />
                  </Field>
                </div>
                <p className="mt-3 text-xs text-gris-500">
                  Embarazo y lactancia contraindican toxina y rellenos.
                </p>
              </Card>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <Card>
              <CardTitle className="mb-4">Exploración física</CardTitle>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                <Field label="Tensión arterial">
                  <Input
                    unidad="mmHg"
                    value={f.exploracion_fisica.tension_arterial ?? ''}
                    onChange={(e) => setExp({ tension_arterial: e.target.value || null })}
                  />
                </Field>
                {CAMPOS_NUM.map((c) => (
                  <Field key={c.clave} label={c.label}>
                    <Input
                      unidad={c.unidad}
                      inputMode={c.entero ? 'numeric' : 'decimal'}
                      value={n[c.clave]}
                      invalid={errorDeRango(c.clave, n[c.clave]) !== null}
                      onChange={(e) => setNums({ ...n, [c.clave]: e.target.value })}
                    />
                  </Field>
                ))}
                <Field label="IMC" ayuda="Se calcula solo.">
                  <Input readOnly value={imc} className="font-mono" />
                </Field>
              </div>
              <Field label="Fototipo (Fitzpatrick)" className="mt-4">
                <PillGroup
                  ariaLabel="Fototipo"
                  value={f.exploracion_fisica.fototipo}
                  onChange={(v) => setExp({ fototipo: v })}
                  options={FOTOTIPOS.map((x) => ({ value: x, label: x }))}
                />
              </Field>
              <Field label="Tipo de piel" className="mt-4">
                <PillGroup
                  ariaLabel="Tipo de piel"
                  value={f.exploracion_fisica.tipo_piel}
                  onChange={(v) => setExp({ tipo_piel: v })}
                  options={PIELES}
                />
              </Field>
              <Field label="Exploración de la zona" requerido className="mt-4">
                <Textarea
                  rows={4}
                  value={f.exploracion_fisica.descripcion}
                  onChange={(e) => setExp({ descripcion: e.target.value })}
                  aria-invalid={intentado && !f.exploracion_fisica.descripcion.trim()}
                  className="aria-invalid:border-error"
                />
              </Field>
            </Card>

            <Card>
              <CardTitle className="mb-4">Diagnóstico y tratamiento</CardTitle>
              <Field label="Diagnóstico" requerido>
                <Textarea
                  rows={2}
                  className="min-h-0 aria-invalid:border-error"
                  value={f.diagnostico}
                  aria-invalid={intentado && !f.diagnostico.trim()}
                  onChange={(e) => setForm({ ...f, diagnostico: e.target.value })}
                />
              </Field>
              <Field label="Plan de tratamiento" requerido className="mt-4">
                <Textarea
                  rows={4}
                  className="aria-invalid:border-error"
                  value={f.plan_tratamiento}
                  aria-invalid={intentado && !f.plan_tratamiento.trim()}
                  onChange={(e) => setForm({ ...f, plan_tratamiento: e.target.value })}
                />
              </Field>
              <Field label="Pronóstico" className="mt-4">
                <select
                  className="h-11 w-full rounded-md border border-gris-300 bg-blanco px-3 text-sm focus:border-azul-600 focus:outline-none focus:ring-2 focus:ring-azul-100"
                  value={f.pronostico ?? ''}
                  onChange={(e) =>
                    setForm({ ...f, pronostico: (e.target.value || null) as Pronostico | null })
                  }
                >
                  <option value="">Sin definir</option>
                  <option value="bueno">Bueno</option>
                  <option value="reservado">Reservado</option>
                  <option value="malo">Malo</option>
                </select>
              </Field>
            </Card>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-end gap-3">
          {estado.tipo === 'ok' && (
            <Callout tipo="exito" titulo="Historia clínica guardada" className="w-full lg:w-1/2" />
          )}
          {estado.tipo === 'error' && (
            <Callout tipo="aviso" titulo="No se guardó" className="w-full lg:w-1/2">
              {estado.msg}
            </Callout>
          )}
          {intentado && faltantes && (
            <p className="text-sm text-error">
              {numInvalidos.length > 0
                ? `Revisa ${numInvalidos.map((c) => `${c.label.toLowerCase()} (${errorDeRango(c.clave, n[c.clave])})`).join(', ')}.`
                : 'Completa exploración de la zona, diagnóstico y plan de tratamiento.'}
            </p>
          )}
          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={() => navigate(`/pacientes/${id}`)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={estado.tipo === 'guardando'}>
              {estado.tipo === 'guardando' ? 'Guardando…' : 'Guardar historia clínica'}
            </Button>
          </div>
        </div>
      </form>
    </>
  )
}
