import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-azul-600 text-blanco hover:bg-azul-700',
        outline: 'border border-azul-600 bg-blanco text-azul-600 hover:bg-azul-50',
        ghost: 'text-azul-600 hover:bg-azul-50',
        destructive: 'bg-error text-blanco hover:opacity-90',
        icon: 'border border-gris-300 bg-blanco text-gris-700 hover:bg-gris-100',
      },
      size: {
        default: 'h-11 px-5',
        // Mínimo táctil de la guía: 44 px (h-11). 'sm' solo reduce el padding.
        sm: 'h-11 px-3',
        icon: 'size-11',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  },
)
Button.displayName = 'Button'
