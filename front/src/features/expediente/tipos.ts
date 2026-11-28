/**
 * Contratos de la API del expediente clínico (ver doc "SKINMED · Contratos API del expediente clínico").
 * Nombres en snake_case para coincidir 1:1 con los modelos Pydantic del backend FastAPI.
 */

export type Sexo = 'F' | 'M' | 'Otro'
export type Severidad = 'leve' | 'moderada' | 'grave'
export type TipoProcedimiento = 'botox' | 'relleno' | 'laser' | 'otro'
export type Unidad = 'U' | 'ml' | 'sesion'
export type Fototipo = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI'
export type TipoPiel = 'normal' | 'seca' | 'grasa' | 'mixta' | 'sensible'
export type Pronostico = 'bueno' | 'reservado' | 'malo'

export interface Medico {
  id: number
  nombre: string
  cedula_profesional: string
}

export interface Alergia {
  id: number
  sustancia: string
  reaccion: string | null
  severidad: Severidad
}

export interface PacienteResumen {
  id: number
  folio: string
  nombre_completo: string
  fecha_nacimiento: string
  edad: number
  sexo: Sexo
  telefono: string
  alergias: Alergia[]
  fecha_registro: string
  proxima_revaloracion: string | null
  estado: 'activo' | 'revaloracion' | 'alta'
}

export interface SignosVitales {
  tension_arterial: string | null
  frecuencia_cardiaca: number | null
  peso_kg: number | null
  temperatura_c: number | null
}

export interface NotaEvolucion {
  id: number
  texto: string
  diagnostico: string | null
  indicaciones: string | null
  signos_vitales: SignosVitales | null
  corrige_a_nota_id: number | null
  creada_en: string
  medico: Medico
}

export interface Procedimiento {
  id: number
  consulta_id: number
  tipo: TipoProcedimiento
  nombre: string
  zona: string
  producto: string
  lote: string | null
  cantidad: number
  unidad: Unidad
  observaciones: string | null
  consentimiento_id: number
}

export interface Consulta {
  id: number
  paciente_id: number
  fecha_hora: string
  motivo: string
  nota: NotaEvolucion
  procedimientos: Procedimiento[]
  medico: Medico
}

export interface Consentimiento {
  id: number
  tratamiento: TipoProcedimiento | 'fotografias'
  nombre: string
  firmado_en: string
}

export interface Pagina<T> {
  items: T[]
  total: number
}

/** Antecedente con respuesta Sí/No y detalle opcional (formato de historia clínica del consultorio) */
export interface Antecedente {
  clave: string
  etiqueta: string
  presente: boolean | null
  detalle: string | null
}

export interface ExploracionFisica {
  tension_arterial: string | null
  frecuencia_cardiaca: number | null
  frecuencia_respiratoria: number | null
  temperatura_c: number | null
  peso_kg: number | null
  talla_m: number | null
  fototipo: Fototipo | null
  tipo_piel: TipoPiel | null
  descripcion: string
}

export interface GinecoObstetricos {
  fecha_ultima_menstruacion: string | null
  embarazo_actual: boolean | null
  lactancia: boolean | null
}

export interface HistoriaClinica {
  paciente_id: number
  heredofamiliares: Antecedente[]
  personales_patologicos: Antecedente[]
  no_patologicos: Antecedente[]
  gineco_obstetricos: GinecoObstetricos | null
  exploracion_fisica: ExploracionFisica
  diagnostico: string
  plan_tratamiento: string
  pronostico: Pronostico | null
  capturada_por_paciente_en: string | null
  actualizado_en: string
  actualizado_por: Medico
}

export type HistoriaClinicaInput = Omit<
  HistoriaClinica,
  'paciente_id' | 'actualizado_en' | 'actualizado_por' | 'capturada_por_paciente_en'
>

export interface ProcedimientoInput {
  tipo: TipoProcedimiento
  nombre: string
  zona: string
  producto: string
  lote: string | null
  cantidad: number
  unidad: Unidad
  observaciones: string | null
  consentimiento_id: number
}

/** POST /pacientes/{id}/consultas — fecha, hora y médico los pone el servidor desde el token */
export interface ConsultaInput {
  motivo: string
  nota: {
    texto: string
    diagnostico: string | null
    indicaciones: string | null
    signos_vitales: SignosVitales | null
  }
  procedimientos: ProcedimientoInput[]
  proxima_revaloracion: string | null
}

export interface ApiError {
  status: number
  detail: string
}
