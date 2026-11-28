import * as React from 'react'
import { cn } from '@/lib/utils'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Unidad que se muestra dentro del campo (mmHg, kg, U…) */
  unidad?: string
  invalid?: boolean
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, unidad, invalid, ...props }, ref) => {
    const input = (
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          'h-11 w-full rounded-md border border-gris-300 bg-blanco px-3 text-sm text-gris-900 placeholder:text-gris-500',
          'focus:border-azul-600 focus:outline-none focus:ring-2 focus:ring-azul-100',
          'read-only:bg-gris-100 read-only:text-gris-700 aria-invalid:border-error',
          unidad && 'pr-14 font-mono',
          className,
        )}
        {...props}
      />
    )
    if (!unidad) return input
    return (
      <div className="relative">
        {input}
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-mono text-xs text-gris-500">
          {unidad}
        </span>
      </div>
    )
  },
)
Input.displayName = 'Input'
