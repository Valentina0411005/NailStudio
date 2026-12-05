import { Link, Outlet } from 'react-router-dom'

export function AdminLayout() {
  return (
    <div className="page-shell">
      <header className="border-bottom bg-white">
        <nav className="container navbar py-3" aria-label="Navegación administrativa">
          <Link className="navbar-brand brand-mark" to="/admin">
            NailStudio Admin
          </Link>
          <Link className="btn btn-outline-secondary btn-sm ms-auto" to="/">
            Ir a la tienda
          </Link>
        </nav>
      </header>
      <main className="container py-5">
        <Outlet />
      </main>
    </div>
  )
}
