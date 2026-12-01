// Pantallas del módulo de fotos. Las rutas están en app/router.tsx.
import { EnConstruccion } from '@/components/EnConstruccion'

export { GaleriaPage } from './GaleriaPage' // Evelyn Rendón
export { CapturaFotosPage } from './CapturaFotosPage' // Evelyn Rendón

export function ComparacionPage() {
  return <EnConstruccion titulo="Comparación antes y después" responsable="Mirtha Castro" />
}
