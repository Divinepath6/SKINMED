import { api } from '@/lib/api'
import { expedienteApi } from '@/features/expediente/api'
import type { Consentimiento } from '@/features/expediente/tipos'
import type { Angulo, Fotografia, SesionFoto, SesionFotoInput } from './tipos'
import * as mock from './mock'

/** Con VITE_USAR_MOCK=true las pantallas usan datos de prueba mientras el backend no está listo. */
const USA_MOCK = import.meta.env.VITE_USAR_MOCK === 'true'

/** Servicios de las pantallas de fotos: un método por endpoint (back/docs/endpoints.md). */
export const fotosApi = {
  /** Galería: sesiones del paciente con sus fotos (el backend las regresa de la más antigua a la más nueva). */
  sesiones: (pacienteId: number) =>
    USA_MOCK ? mock.sesiones(pacienteId) : api.get<SesionFoto[]>(`/pacientes/${pacienteId}/sesiones-foto`),

  /** Abre una sesión. El backend responde 403 si el paciente no firmó la autorización de fotos. */
  crearSesion: (pacienteId: number, body: SesionFotoInput) =>
    USA_MOCK
      ? mock.crearSesion(pacienteId, body)
      : api.post<SesionFoto>(`/pacientes/${pacienteId}/sesiones-foto`, body),

  /** Sube la foto de un ángulo (multipart). Una foto por ángulo en cada sesión (409 si se repite). */
  subirFoto: (sesionId: number, angulo: Angulo, archivo: Blob) => {
    if (USA_MOCK) return mock.subirFoto(sesionId, angulo, archivo)
    const datos = new FormData()
    datos.append('angulo', angulo)
    datos.append('archivo', archivo, `${angulo}.jpg`)
    return api.post<Fotografia>(`/sesiones-foto/${sesionId}/fotografias`, datos)
  },

  /** Imagen de una foto. Se descarga con el token porque el archivo solo se ve con sesión iniciada. */
  imagen: (foto: Fotografia) => (USA_MOCK ? mock.imagen(foto) : api.blob(foto.archivo_url)),

  /** Autorización de fotografías firmada (o null). Sin ella no se pueden tomar fotos. */
  autorizacion: async (pacienteId: number): Promise<Consentimiento | null> => {
    const lista = USA_MOCK ? await mock.consentimientos(pacienteId) : await expedienteApi.consentimientos(pacienteId)
    return lista.find((c) => c.tratamiento === 'fotografias') ?? null
  },
}
