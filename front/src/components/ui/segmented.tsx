import { cn } from '@/lib/utils'

interface Option<T extends string> {
  value: T
  label: string
}

/**
 * Control segmentado Sí/No y similares (guía: componente Sí/No).
 * - `value = null` es el estado "sin respuesta": ninguna opción marcada (p. ej. autorización de fotos,
 *   para no registrar un "No" que el paciente no eligió).
 * - `tamano`: 'normal' = 44 px (mínimo táctil), 'grande' = 56 px (pantallas en modo paciente).
 */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  tamano = 'normal',
}: {
  value: T | null
  onChange: (v: T) => void
  options: Option<T>[]
  ariaLabel: string
  tamano?: 'normal' | 'grande'
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="inline-flex overflow-hidden rounded-md border border-gris-300"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            tamano === 'grande' ? 'h-14 min-w-20 px-6 text-base' : 'h-11 min-w-12 px-4 text-sm',
            'font-medium transition-colors',
            value === o.value ? 'bg-azul-600 text-blanco' : 'bg-blanco text-gris-700 hover:bg-gris-50',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Grupo de píldoras de selección única (fototipo, tipo de piel) */
export function PillGroup<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
}: {
  value: T | null
  onChange: (v: T) => void
  options: Option<T>[]
  ariaLabel: string
}) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'h-11 min-w-11 rounded-full border px-4 text-sm transition-colors',
            value === o.value
              ? 'border-azul-600 bg-azul-100 text-azul-700'
              : 'border-gris-300 bg-blanco text-gris-700 hover:bg-gris-50',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
