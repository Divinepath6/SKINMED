/**
 * Borrador local de la nota de consulta, por paciente, para no perder lo escrito al ir a firmar
 * un consentimiento en la tablet. Vive en sessionStorage (se pierde al cerrar la pestaña),
 * caduca a las 2 horas y se borra al guardar, al cancelar o al cerrar sesión.
 */
const PREFIJO = 'skinmed:borrador-consulta:'
const VIGENCIA_MS = 2 * 60 * 60 * 1000

const clave = (pacienteId: number) => `${PREFIJO}${pacienteId}`

export function leerBorrador<T>(pacienteId: number, ahora = Date.now()): T | null {
  try {
    const t = sessionStorage.getItem(clave(pacienteId))
    if (!t) return null
    const { guardado_en, datos } = JSON.parse(t) as { guardado_en: number; datos: T }
    if (ahora - guardado_en > VIGENCIA_MS) {
      sessionStorage.removeItem(clave(pacienteId))
      return null
    }
    return datos
  } catch {
    return null
  }
}

export function guardarBorrador<T>(pacienteId: number, datos: T): void {
  try {
    sessionStorage.setItem(clave(pacienteId), JSON.stringify({ guardado_en: Date.now(), datos }))
  } catch {
    /* sin almacenamiento disponible: el borrador simplemente no se conserva */
  }
}

export function borrarBorrador(pacienteId: number): void {
  try {
    sessionStorage.removeItem(clave(pacienteId))
  } catch {
    /* nada que borrar */
  }
}

/** Para el módulo de autenticación: llamar al cerrar sesión o al bloquear la tablet. */
export function borrarTodosLosBorradores(): void {
  try {
    for (const k of Object.keys(sessionStorage)) if (k.startsWith(PREFIJO)) sessionStorage.removeItem(k)
  } catch {
    /* nada que borrar */
  }
}
