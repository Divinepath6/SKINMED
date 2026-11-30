import * as React from 'react'
import * as LabelPrimitive from '@radix-ui/react-label'
import { cn } from '@/lib/utils'

interface LabelProps extends React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> {
  requerido?: boolean
}

export function Label({ className, requerido, children, ...props }: LabelProps) {
  return (
    <LabelPrimitive.Root
      className={cn('mb-1.5 block text-sm font-semibold text-gris-900', className)}
      {...props}
    >
      {children}
      {requerido && <span className="ml-0.5 text-error">*</span>}
    </LabelPrimitive.Root>
  )
}

/** Etiqueta + control + ayuda opcional. Asocia la etiqueta al control aunque no se pase htmlFor. */
export function Field({
  label,
  htmlFor,
  requerido,
  ayuda,
  className,
  children,
}: {
  label: string
  htmlFor?: string
  requerido?: boolean
  ayuda?: string
  className?: string
  children: React.ReactNode
}) {
  const autoId = React.useId()
  let controlId = htmlFor
  let control = children
  if (!controlId && React.isValidElement<{ id?: string }>(children)) {
    const el = children as React.ReactElement<{ id?: string }>
    controlId = el.props.id ?? autoId
    if (!el.props.id) control = React.cloneElement(el, { id: controlId })
  }
  return (
    <div className={className}>
      <Label htmlFor={controlId} requerido={requerido}>
        {label}
      </Label>
      {control}
      {ayuda && <p className="mt-1 text-xs text-gris-500">{ayuda}</p>}
    </div>
  )
}
