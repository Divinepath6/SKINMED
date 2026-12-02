/**
 * Datos de las pantallas de consentimientos. El contrato con Backend sigue pendiente
 * (ver back/docs/api/expediente.md, "Por confirmar", y el issue #6).
 */

export type Respuesta = 'acepta' | 'rechaza'
export type TipoCarta = 'tratamiento' | 'fotografia'
export type Tratamiento = 'botox' | 'relleno' | 'laser' | 'otro'

export interface CartaFirmada {
  id: number
  tipo: TipoCarta
  titulo: string
  firmado_en: string
  /** null = el servidor no guardó la respuesta; nunca se interpreta como permiso. */
  respuesta: Respuesta | null
}

export interface CartaDetalle extends CartaFirmada {
  medico: string | null
  parrafos: string[]
  /** Imagen de la firma; null si todavía no se puede cargar. */
  firma: string | null
}

export interface FirmaInput {
  tipo: TipoCarta
  tratamiento: Tratamiento | null
  titulo: string
  texto_carta: string
  respuesta: Respuesta
  /** PNG como data URL */
  firma: string
}

/** Estado de la firma en pantalla: solo "confirmada" permite enviar. */
export type Firma =
  | { estado: 'vacia' }
  | { estado: 'trazo' }
  | { estado: 'confirmada'; imagen: string; confirmadaEn: string }
