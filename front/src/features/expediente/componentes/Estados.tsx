import { Loader2, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Cargando({ texto = 'Cargando expediente…' }: { texto?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-24 text-sm text-gris-500">
      <Loader2 className="size-5 animate-spin" aria-hidden /> {texto}
    </div>
  )
}

export function ErrorCarga({ error, onReintentar }: { error: Error; onReintentar: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-24 text-center">
      <SearchX className="size-10 text-gris-300" aria-hidden />
      <p className="font-display text-lg font-semibold">No se pudo cargar la información</p>
      <p className="text-sm text-gris-500">{error.message}</p>
      <Button variant="outline" onClick={onReintentar}>
        Reintentar
      </Button>
    </div>
  )
}
