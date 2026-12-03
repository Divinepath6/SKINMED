import * as React from 'react'
import { cn } from '@/lib/utils'

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'min-h-24 w-full rounded-md border border-gris-300 bg-blanco px-3 py-2.5 text-sm leading-relaxed text-gris-900',
      'focus:border-azul-600 focus:outline-none focus:ring-2 focus:ring-azul-100',
      className,
    )}
    {...props}
  />
))
Textarea.displayName = 'Textarea'
