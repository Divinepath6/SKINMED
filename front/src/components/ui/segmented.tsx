import { cn } from '@/lib/utils'

interface Option<T extends string> {
  value: T
  label: string
}

/** Control segmentado Sí/No y similares (guía: Interruptor de opciones) */
export function Segmented<T extends string>({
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
            'h-10 min-w-12 px-4 text-sm font-medium transition-colors',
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
            'h-10 min-w-11 rounded-full border px-4 text-sm transition-colors',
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
