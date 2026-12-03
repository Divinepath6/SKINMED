import { api } from '@/lib/api'
import { CARTAS, TEXTO_PENDIENTE } from './cartas'
import * as mock from './mock'
import type { CartaDetalle, CartaFirmada, FirmaInput, Tratamiento } from './tipos'

export const USA_MOCK = import.meta.env.VITE_USAR_MOCK === 'true'

/** Forma que regresa hoy el backend (back/app/schemas.py, ConsentimientoOut). */
interface CartaServidor {
  id: number
  tipo: 'tratamiento' | 'fotografia'
  tratamiento: string | null
  texto_carta: string
  fecha_firma: string
}

const adaptar = (c: CartaServidor): CartaDetalle => ({
  id: c.id,
  tipo: c.tipo,
  titulo: c.tipo === 'fotografia' ? 'Autorización de fotografías' : `Consentimiento informado · ${c.tratamiento}`,
  firmado_en: c.fecha_firma,
  // El servidor no guarda la respuesta: en fotografías no se puede saber si autorizó.
  respuesta: c.tipo === 'fotografia' ? null : 'acepta',
  medico: null,
  parrafos: c.texto_carta.split('\n'),
  firma: null,
})

const listarServidor = async (pacienteId: number) =>
  (await api.get<CartaServidor[]>(`/pacientes/${pacienteId}/consentimientos`)).map(adaptar)

export const consentimientosApi = {
  listar: (pacienteId: number): Promise<CartaFirmada[]> => (USA_MOCK ? mock.listar() : listarServidor(pacienteId)),

  detalle: async (pacienteId: number, id: number): Promise<CartaDetalle> => {
    if (USA_MOCK) return mock.detalle(id)
    const carta = (await listarServidor(pacienteId)).find((c) => c.id === id)
    if (!carta) throw new Error('No se encontró la carta.')
    return carta
  },

  guardar: async (pacienteId: number, datos: FirmaInput): Promise<unknown> => {
    if (USA_MOCK) return mock.guardar(datos)
    // Seguridad (issue #6): el backend ignora la respuesta y cualquier registro de fotografía permite
    // tomar fotos. Un "No" jamás se envía mientras no exista ese campo: sin registro no hay permiso,
    // así que se termina el flujo sin error y sin enviar nada.
    if (datos.tipo === 'fotografia' && datos.respuesta === 'rechaza') return null
    // No se registra como firmada una carta que todavía no tiene texto.
    if (datos.texto_carta.includes(TEXTO_PENDIENTE)) {
      throw new Error('Esta carta todavía no tiene un texto aprobado. Avisa a tu médico.')
    }
    return api.post(`/pacientes/${pacienteId}/consentimientos`, {
      tipo: datos.tipo,
      tratamiento: datos.tratamiento ? CARTAS[datos.tratamiento as Tratamiento].procedimiento : null,
      texto_carta: datos.texto_carta,
      firma_base64: datos.firma,
    })
  },

  /** Todavía no existe un servicio que genere el PDF: se informa el error en lugar de simularlo. */
  descargarPdf: (_pacienteId: number, _id: number): Promise<void> =>
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('El servicio para generar el PDF todavía no existe.')), 700),
    ),
}
