import { api, ApiError } from '@/lib/api'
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
import * as mock from './mock'

/** Con VITE_USAR_MOCK=true las pantallas usan datos de prueba mientras el backend no está listo. */
const USA_MOCK = import.meta.env.VITE_USAR_MOCK === 'true'

/** Servicios que consumen las pantallas del expediente: un método por endpoint (back/docs/api/expediente.md). */
export const expedienteApi = {
  paciente: (id: number) => (USA_MOCK ? mock.paciente(id) : api.get<PacienteResumen>(`/pacientes/${id}`)),

  consultas: (id: number, limit = 20, offset = 0) =>
    USA_MOCK
      ? mock.consultas(id)
      : api.get<Pagina<Consulta>>(`/pacientes/${id}/consultas?limit=${limit}&offset=${offset}`),

  alergias: (id: number) => (USA_MOCK ? mock.alergias(id) : api.get<Alergia[]>(`/pacientes/${id}/alergias`)),

  consentimientos: (id: number) =>
    USA_MOCK
      ? mock.consentimientos(id)
      : api.get<Consentimiento[]>(`/pacientes/${id}/consentimientos?vigente=true`),

  crearConsulta: (id: number, body: ConsultaInput) =>
    USA_MOCK ? mock.crearConsulta(id, body) : api.post<Consulta>(`/pacientes/${id}/consultas`, body),

  historiaClinica: (id: number) =>
    USA_MOCK ? mock.historia(id) : api.get<HistoriaClinica>(`/pacientes/${id}/historia-clinica`),

  guardarHistoriaClinica: (id: number, body: HistoriaClinicaInput) =>
    USA_MOCK
      ? mock.guardarHistoria(id, body)
      : api.put<HistoriaClinica>(`/pacientes/${id}/historia-clinica`, body),

  medicoActual: () => (USA_MOCK ? mock.medico() : api.get<Medico>('/usuarios/me')),
}

/** Texto para el usuario a partir de un error de la API ({ "detail": "..." } o texto plano). */
export function mensajeDeError(err: unknown, porDefecto: string): string {
  if (!(err instanceof ApiError)) return porDefecto
  try {
    const cuerpo = JSON.parse(err.message) as { detail?: unknown }
    if (typeof cuerpo.detail === 'string') return cuerpo.detail
    if (Array.isArray(cuerpo.detail)) return 'Revisa los campos marcados.'
  } catch {
    /* el backend respondió texto plano */
  }
  return err.message || porDefecto
}
