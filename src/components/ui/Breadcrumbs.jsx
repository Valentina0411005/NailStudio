import { Link } from 'react-router-dom'

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Ruta de navegación" className="studio-breadcrumbs">
      <ol>
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1
          return (
            <li
              aria-current={isCurrent ? 'page' : undefined}
              key={`${item.label}-${index}`}
            >
              {item.to && !isCurrent ? <Link to={item.to}>{item.label}</Link> : item.label}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
