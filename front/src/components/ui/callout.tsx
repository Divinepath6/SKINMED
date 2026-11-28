import * as React from 'react'
import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

const estilos = {
  info: { box: 'border-azul-600 bg-azul-50', icon: <Info className="size-5 text-azul-600" /> },
  exito: { box: 'border-exito bg-exito-bg', icon: <CircleCheck className="size-5 text-exito" /> },
  aviso: { box: 'border-aviso bg-aviso-bg', icon: <CircleAlert className="size-5 text-aviso" /> },
} as const

export function Callout({
  tipo,
  titulo,
  children,
  accion,
  className,
}: {
  tipo: keyof typeof estilos
  titulo: string
  children?: React.ReactNode
  accion?: React.ReactNode
  className?: string
}) {
  const e = estilos[tipo]
  return (
    <div role="status" className={cn('flex gap-3 rounded-md border-l-4 p-4', e.box, className)}>
      <span className="mt-0.5 shrink-0">{e.icon}</span>
      <div className="flex-1 text-sm text-gris-900">
        <p className="font-semibold">{titulo}</p>
        {children && <div className="mt-0.5 text-gris-700">{children}</div>}
      </div>
      {accion}
    </div>
  )
}
