import type {
  Alergia,
  Consentimiento,
  Consulta,
  ConsultaInput,
  HistoriaClinica,
  HistoriaClinicaInput,
  Medico,
  Pagina,
  PacienteResumen,
} from './tipos'
import { ApiError } from '@/lib/api'

const error = (status: number, detail: string) => new ApiError(status, JSON.stringify({ detail }))

/** Datos de prueba con la misma forma que la API, para desarrollar sin backend. */

const espera = <T>(v: T, ms = 250) => new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), ms))

const MEDICO: Medico = {
  id: 1,
  nombre: 'Dr. Zaulo Emmanuel Alcaraz Hernández',
  cedula_profesional: '5833903',
}

const ALERGIAS: Alergia[] = [
  { id: 1, sustancia: 'Penicilina', reaccion: 'Urticaria', severidad: 'grave' },
  { id: 2, sustancia: 'Látex', reaccion: 'Dermatitis de contacto', severidad: 'moderada' },
]

const PACIENTE: PacienteResumen = {
  id: 142,
  folio: 'EXP-2026-0142',
  nombre_completo: 'María Fernanda López Ruiz',
  fecha_nacimiento: '1992-03-08',
  edad: 34,
  sexo: 'F',
  telefono: '667 123 4567',
  alergias: ALERGIAS,
  fecha_registro: '2026-11-16T17:05:00Z',
  proxima_revaloracion: '2026-12-01',
  estado: 'revaloracion',
}

const CONSENTIMIENTOS: Consentimiento[] = [
  { id: 10, tratamiento: 'botox', nombre: 'Toxina botulínica', firmado_en: '2026-11-16T16:50:00Z' },
  { id: 11, tratamiento: 'relleno', nombre: 'Ácido hialurónico', firmado_en: '2026-11-16T16:51:00Z' },
  { id: 12, tratamiento: 'fotografias', nombre: 'Autorización de fotos', firmado_en: '2026-11-16T16:49:00Z' },
]

let CONSULTAS: Consulta[] = [
  {
    id: 2,
    paciente_id: 142,
    fecha_hora: '2026-11-16T17:42:00Z',
    motivo: 'Aplicación de toxina y relleno',
    medico: MEDICO,
    nota: {
      id: 2,
      texto:
        'Paciente acude para tratamiento de líneas de expresión. Se aplica toxina botulínica en frente y entrecejo y ácido hialurónico en surco nasogeniano. Sin incidentes. Se indica no recostarse 4 horas y revaloración a los 15 días.',
      diagnostico: 'Líneas de expresión dinámicas',
      indicaciones: 'No recostarse 4 horas, evitar ejercicio 24 horas',
      signos_vitales: {
        tension_arterial: '120/80',
        frecuencia_cardiaca: 72,
        peso_kg: 61.5,
        temperatura_c: 36.5,
      },
      corrige_a_nota_id: null,
      creada_en: '2026-11-16T17:42:00Z',
      medico: MEDICO,
    },
    procedimientos: [
      {
        id: 3,
        consulta_id: 2,
        tipo: 'botox',
        nombre: 'Toxina botulínica',
        zona: 'Frente y entrecejo',
        producto: 'Botox® 100 U',
        lote: 'C7421',
        cantidad: 24,
        unidad: 'U',
        observaciones: null,
        consentimiento_id: 10,
      },
      {
        id: 4,
        consulta_id: 2,
        tipo: 'relleno',
        nombre: 'Ácido hialurónico',
        zona: 'Surco nasogeniano',
        producto: 'Juvéderm® Volift',
        lote: 'J0931',
        cantidad: 1,
        unidad: 'ml',
        observaciones: null,
        consentimiento_id: 11,
      },
    ],
  },
  {
    id: 1,
    paciente_id: 142,
    fecha_hora: '2026-09-02T18:10:00Z',
    motivo: 'Láser fraccionado en mejillas',
    medico: MEDICO,
    nota: {
      id: 1,
      texto: 'Sesión de láser fraccionado en mejillas por cicatrices de acné. Eritema leve esperado.',
      diagnostico: 'Cicatrices atróficas de acné',
      indicaciones: 'Protector solar FPS 50',
      signos_vitales: null,
      corrige_a_nota_id: null,
      creada_en: '2026-09-02T18:10:00Z',
      medico: MEDICO,
    },
    procedimientos: [
      {
        id: 1,
        consulta_id: 1,
        tipo: 'laser',
        nombre: 'Láser fraccionado',
        zona: 'Mejillas',
        producto: 'CO2 fraccionado',
        lote: null,
        cantidad: 1,
        unidad: 'sesion',
        observaciones: null,
        consentimiento_id: 9,
      },
    ],
  },
]

const ant = (clave: string, etiqueta: string, presente: boolean | null, detalle: string | null = null) => ({
  clave,
  etiqueta,
  presente,
  detalle,
})

let HISTORIA: HistoriaClinica = {
  paciente_id: 142,
  heredofamiliares: [
    ant('diabetes', 'Diabetes', true, 'Madre, tipo 2'),
    ant('hipertension', 'Hipertensión', false),
    ant('cancer', 'Cáncer', false),
    ant('piel', 'Enfermedades de la piel', false),
  ],
  personales_patologicos: [
    ant('alergias', 'Alergias', true, 'Penicilina, látex'),
    ant('cronicas', 'Enfermedades crónicas', false),
    ant('cirugias', 'Cirugías previas', true, 'Rinoplastia, 2019'),
    ant('medicamentos', 'Medicamentos actuales', true, 'Anticonceptivo oral'),
    ant('queloides', 'Queloides o mala cicatrización', false),
  ],
  no_patologicos: [
    ant('tabaquismo', 'Tabaquismo', false),
    ant('alcohol', 'Alcohol', true, 'Social, 1 a 2 veces al mes'),
    ant('drogas', 'Uso de drogas', false),
    ant('sol', 'Exposición solar frecuente', true),
  ],
  gineco_obstetricos: { fecha_ultima_menstruacion: '2026-11-05', embarazo_actual: false, lactancia: false },
  exploracion_fisica: {
    tension_arterial: '120/80',
    frecuencia_cardiaca: 72,
    frecuencia_respiratoria: 16,
    temperatura_c: 36.5,
    peso_kg: 61.5,
    talla_m: 1.64,
    fototipo: 'III',
    tipo_piel: 'mixta',
    descripcion:
      'Líneas dinámicas en frente y entrecejo, grado moderado. Surco nasogeniano marcado. Piel sin lesiones activas.',
  },
  diagnostico: 'Líneas de expresión dinámicas; pérdida de volumen en surco nasogeniano',
  plan_tratamiento:
    'Toxina botulínica en tercio superior. Ácido hialurónico en surco nasogeniano. Revaloración a 15 días con fotos de control.',
  pronostico: 'bueno',
  capturada_por_paciente_en: '2026-11-16T16:40:00Z',
  actualizado_en: '2026-11-16T17:00:00Z',
  actualizado_por: MEDICO,
}

function existe(id: number) {
  if (id !== PACIENTE.id) throw error(404, 'Paciente no encontrado')
}

export async function paciente(id: number): Promise<PacienteResumen> {
  existe(id)
  return espera(PACIENTE)
}
export async function alergias(id: number): Promise<Alergia[]> {
  existe(id)
  return espera(ALERGIAS)
}
export async function consentimientos(id: number): Promise<Consentimiento[]> {
  existe(id)
  return espera(CONSENTIMIENTOS)
}
export async function medico(): Promise<Medico> {
  return espera(MEDICO)
}
export async function historia(id: number): Promise<HistoriaClinica> {
  existe(id)
  return espera(HISTORIA)
}

export async function consultas(id: number): Promise<Pagina<Consulta>> {
  existe(id)
  return espera({ items: CONSULTAS, total: CONSULTAS.length })
}

export async function crearConsulta(id: number, body: ConsultaInput): Promise<Consulta> {
  existe(id)
  const firmados = new Set(CONSENTIMIENTOS.map((c) => c.id))
  const sinFirma = body.procedimientos.find((p) => !firmados.has(p.consentimiento_id))
  if (sinFirma) throw error(409, `Falta consentimiento firmado para ${sinFirma.nombre.toLowerCase()}`)
  const ahora = new Date().toISOString()
  const nuevaId = Math.max(...CONSULTAS.map((c) => c.id)) + 1
  const nueva: Consulta = {
    id: nuevaId,
    paciente_id: id,
    fecha_hora: ahora,
    motivo: body.motivo,
    medico: MEDICO,
    nota: { id: nuevaId, ...body.nota, corrige_a_nota_id: null, creada_en: ahora, medico: MEDICO },
    procedimientos: body.procedimientos.map((p, i) => ({ ...p, id: 100 + i, consulta_id: nuevaId })),
  }
  CONSULTAS = [nueva, ...CONSULTAS]
  if (body.proxima_revaloracion) PACIENTE.proxima_revaloracion = body.proxima_revaloracion
  return espera(nueva, 400)
}

export async function guardarHistoria(id: number, body: HistoriaClinicaInput): Promise<HistoriaClinica> {
  existe(id)
  HISTORIA = { ...HISTORIA, ...body, actualizado_en: new Date().toISOString(), actualizado_por: MEDICO }
  return espera(HISTORIA, 400)
}
