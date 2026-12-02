import { CARTAS, textoDeAutorizacion } from './cartas'
import type { CartaDetalle, CartaFirmada, FirmaInput } from './tipos'

/**
 * Datos de prueba en memoria (se reinician al recargar la página).
 * Para ver los estados, agrega a la dirección ?simular= con uno de estos valores:
 *   error-guardar (falla el primer intento) · vacio · error-lista · error-carta
 */

const MEDICO = 'Dr. Zaulo Emmanuel Alcaraz Hernández'
const simular = () => new URLSearchParams(window.location.search).get('simular')
const espera = <T>(valor: () => T, ms = 600) =>
  new Promise<T>((resolve, reject) =>
    setTimeout(() => {
      try {
        resolve(valor())
      } catch (e) {
        reject(e)
      }
    }, ms),
  )

const TRAZO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 624 300"><path d="M60 190C80 110 110 90 125 190S160 110 185 170S230 150 270 158S330 140 380 142S430 130 460 122" fill="none" stroke="#1f2529" stroke-width="5" stroke-linecap="round"/></svg>',
  )

let cartas: CartaDetalle[] = [
  {
    id: 1,
    tipo: 'tratamiento',
    titulo: CARTAS.botox.titulo,
    firmado_en: '2026-11-26T10:42:00-07:00',
    respuesta: 'acepta',
    medico: MEDICO,
    parrafos: [CARTAS.botox.secciones[0].texto, CARTAS.botox.secciones[2].texto],
    firma: TRAZO,
  },
  {
    id: 2,
    tipo: 'fotografia',
    titulo: 'Autorización de fotografías',
    firmado_en: '2026-11-26T10:45:00-07:00',
    respuesta: 'rechaza',
    medico: MEDICO,
    parrafos: textoDeAutorizacion().split('\n'),
    firma: TRAZO,
  },
  {
    id: 3,
    tipo: 'tratamiento',
    titulo: CARTAS.relleno.titulo,
    firmado_en: '2026-10-14T16:10:00-07:00',
    respuesta: 'acepta',
    medico: MEDICO,
    parrafos: [
      'Se aplicará ácido hialurónico en el surco nasogeniano.',
      'Dolor leve, enrojecimiento, inflamación o moretón en el sitio de aplicación.',
    ],
    firma: TRAZO,
  },
]

const resumen = ({ id, tipo, titulo, firmado_en, respuesta }: CartaDetalle): CartaFirmada => ({
  id,
  tipo,
  titulo,
  firmado_en,
  respuesta,
})

export function listar(): Promise<CartaFirmada[]> {
  return espera(() => {
    if (simular() === 'error-lista') throw new Error('Revisa la conexión e intenta de nuevo.')
    if (simular() === 'vacio') return []
    return [...cartas].sort((a, b) => b.firmado_en.localeCompare(a.firmado_en)).map(resumen)
  })
}

export function detalle(id: number): Promise<CartaDetalle> {
  return espera(() => {
    const carta = cartas.find((c) => c.id === id)
    if (!carta || simular() === 'error-carta') throw new Error('Intenta de nuevo.')
    return { ...carta }
  }, 300)
}

let yaFalloAlGuardar = false

export function guardar(datos: FirmaInput): Promise<CartaFirmada> {
  return espera(() => {
    if (simular() === 'error-guardar' && !yaFalloAlGuardar) {
      yaFalloAlGuardar = true
      throw new Error('Intenta de nuevo o avisa a tu médico.')
    }
    const nueva: CartaDetalle = {
      id: Math.max(0, ...cartas.map((c) => c.id)) + 1,
      tipo: datos.tipo,
      titulo: datos.titulo,
      firmado_en: new Date().toISOString(),
      respuesta: datos.respuesta,
      medico: MEDICO,
      parrafos: datos.texto_carta.split('\n'),
      firma: datos.firma,
    }
    cartas = [...cartas, nueva]
    return resumen(nueva)
  }, 900)
}
