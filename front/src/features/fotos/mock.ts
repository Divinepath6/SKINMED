import { ApiError } from '@/lib/api'
import * as expediente from '@/features/expediente/mock'
import type { Consentimiento } from '@/features/expediente/tipos'
import type { Angulo, Fotografia, SesionFoto, SesionFotoInput } from './tipos'

/**
 * Datos de prueba con la misma forma que la API, para desarrollar sin backend.
 * Para probar otros estados agrega a la URL (solo en modo mock):
 *   ?escenario=vacio             → paciente sin fotos
 *   ?escenario=sin-autorizacion  → paciente sin autorización de fotos (captura bloqueada)
 */

const error = (status: number, detail: string) => new ApiError(status, JSON.stringify({ detail }))
const espera = <T>(v: T, ms = 250) => new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), ms))

type Escenario = 'normal' | 'vacio' | 'sin-autorizacion'
function escenario(): Escenario {
  const e = new URLSearchParams(window.location.search).get('escenario')
  return e === 'vacio' || e === 'sin-autorizacion' ? e : 'normal'
}

const foto = (id: number, sesion_id: number, angulo: Angulo, creado_en: string): Fotografia => ({
  id,
  sesion_id,
  angulo,
  creado_en,
  archivo_url: `/fotografias/${id}/archivo`,
})

const sesion = (id: number, fecha: string, nota_id: number | null, primeraFoto: number): SesionFoto => ({
  id,
  paciente_id: 142,
  medico_id: 1,
  nota_id,
  fecha,
  fotografias: [
    foto(primeraFoto, id, 'frente', fecha),
    foto(primeraFoto + 1, id, 'perfil_derecho', fecha),
    foto(primeraFoto + 2, id, 'perfil_izquierdo', fecha),
  ],
})

// Mismo orden que el backend: de la más antigua a la más nueva.
let SESIONES: SesionFoto[] = [
  sesion(1, '2026-09-02T18:05:00Z', 1, 1), // antes del láser fraccionado (consulta 1)
  sesion(2, '2026-09-17T19:15:00Z', null, 4), // revaloración a los 15 días
  sesion(3, '2026-11-16T17:38:00Z', 2, 7), // antes de toxina y relleno (consulta 2)
]

/** Fotos tomadas en la sesión de prueba (se guardan en memoria mientras la página está abierta) */
const SUBIDAS = new Map<number, Blob>()

export async function consentimientos(id: number): Promise<Consentimiento[]> {
  const lista = await expediente.consentimientos(id)
  return escenario() === 'sin-autorizacion' ? lista.filter((c) => c.tratamiento !== 'fotografias') : lista
}

export async function sesiones(id: number): Promise<SesionFoto[]> {
  await expediente.paciente(id) // 404 si el paciente no existe
  return espera(escenario() === 'normal' ? SESIONES.filter((s) => s.paciente_id === id) : [])
}

export async function crearSesion(id: number, body: SesionFotoInput): Promise<SesionFoto> {
  await expediente.paciente(id)
  if (escenario() === 'sin-autorizacion')
    throw error(403, 'El paciente no tiene un consentimiento de fotografía firmado')
  const nueva: SesionFoto = {
    id: Math.max(0, ...SESIONES.map((s) => s.id)) + 1,
    paciente_id: id,
    medico_id: 1,
    nota_id: body.nota_id,
    fecha: new Date().toISOString(),
    fotografias: [],
  }
  SESIONES = [...SESIONES, nueva]
  return espera(nueva, 300)
}

export async function subirFoto(sesionId: number, angulo: Angulo, archivo: Blob): Promise<Fotografia> {
  const s = SESIONES.find((x) => x.id === sesionId)
  if (!s) throw error(404, 'Sesión de fotos no encontrada')
  if (s.fotografias.some((f) => f.angulo === angulo)) throw error(409, `Esta sesión ya tiene la foto de '${angulo}'`)
  const id = Math.max(0, ...SESIONES.flatMap((x) => x.fotografias.map((f) => f.id))) + 1
  const nueva = foto(id, sesionId, angulo, new Date().toISOString())
  s.fotografias.push(nueva)
  SUBIDAS.set(id, archivo)
  return espera(nueva, 400)
}

export async function imagen(f: Fotografia): Promise<Blob> {
  const subida = SUBIDAS.get(f.id)
  if (subida) return espera(subida, 100)
  // Sesiones más recientes se ven con la piel más clara (simula el "después").
  const tono = f.sesion_id === 1 ? 0 : f.sesion_id === 2 ? 1 : 2
  return new Promise((r) => setTimeout(() => r(new Blob([svgFoto(f.angulo, tono)], { type: 'image/svg+xml' })), 150))
}

/** Imagen de relleno: silueta sobre fondo cálido (no son fotos reales de pacientes). */
function svgFoto(angulo: Angulo, tono: number): string {
  const fondos = [
    ['#e9b3a0', '#d49580'],
    ['#efc2b0', '#dca793'],
    ['#f4d3c4', '#e6b9a6'],
  ][tono]
  const cabeza =
    angulo === 'frente'
      ? '<ellipse cx="150" cy="170" rx="70" ry="92"/><rect x="118" y="250" width="64" height="70" rx="20"/>'
      : angulo === 'perfil_derecho'
        ? '<path d="M110 90 q90 -30 115 70 l18 32 -16 8 q4 40 -22 62 q-40 30 -95 10 z"/><rect x="110" y="250" width="60" height="70" rx="20"/>'
        : '<path d="M190 90 q-90 -30 -115 70 l-18 32 16 8 q-4 40 22 62 q40 30 95 10 z"/><rect x="130" y="250" width="60" height="70" rx="20"/>'
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="300" height="400">
  <defs><radialGradient id="g" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="${fondos[0]}"/><stop offset="1" stop-color="${fondos[1]}"/></radialGradient></defs>
  <rect width="300" height="400" fill="url(#g)"/>
  <g fill="#000" fill-opacity="0.08">${cabeza}</g>
</svg>`
}
