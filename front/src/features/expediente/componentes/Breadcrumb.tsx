import { Fragment } from 'react'
import { Link } from 'react-router'

export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Ruta" className="mb-5 text-sm text-gris-700">
      {items.map((it, i) => (
        <Fragment key={it.label}>
          {i > 0 && <span className="mx-1.5 text-gris-500">/</span>}
          {it.to ? (
            <Link to={it.to} className="text-azul-600 hover:underline">
              {it.label}
            </Link>
          ) : (
            <span aria-current="page">{it.label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  )
}
