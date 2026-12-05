import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="content-container not-found-page">
      <h1 className="h2">Página no encontrada</h1>
      <Link to="/">Volver a la tienda</Link>
    </section>
  )
}
