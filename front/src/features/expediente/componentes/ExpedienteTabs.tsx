import { NavLink } from 'react-router'
import { cn } from '@/lib/utils'

const TABS = [
  { slug: '', label: 'Resumen' },
  { slug: 'historia-clinica', label: 'Historia clínica' },
  { slug: 'fotos', label: 'Fotos' },
  { slug: 'consentimientos', label: 'Consentimientos' },
]

/**
 * Pestañas del expediente como rutas (cada pestaña es enlazable).
 * Orden según el componente "Barra de pestañas" de Figma: … Fotos, Consentimientos, Historial.
 * Padding horizontal 12 px y sin gap (ajuste de Yuri, 29-nov) para que 6 pestañas quepan en 768 px.
 */
export function ExpedienteTabs({ pacienteId }: { pacienteId: number }) {
  return (
    <nav aria-label="Secciones del expediente" className="mt-6 flex overflow-x-auto border-b border-gris-100">
      {TABS.map((t) => (
        <NavLink
          key={t.slug}
          end
          to={`/pacientes/${pacienteId}${t.slug ? `/${t.slug}` : ''}`}
          className={({ isActive }) =>
            cn(
              '-mb-px whitespace-nowrap border-b-2 border-transparent px-3 py-3 text-sm font-medium text-gris-700 hover:text-azul-600',
              isActive && 'border-azul-600 text-azul-600',
            )
          }
        >
          {t.label}
        </NavLink>
      ))}
    </nav>
  )
}
