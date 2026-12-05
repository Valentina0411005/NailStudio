import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <main className="container py-5">
      <h1 className="h2">Página no encontrada</h1>
      <Link to="/">Volver a la tienda</Link>
    </main>
  )
}
