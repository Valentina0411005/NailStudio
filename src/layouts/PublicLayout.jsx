import { Link, Outlet } from 'react-router-dom'

export function PublicLayout() {
  return (
    <div className="page-shell">
      <header className="border-bottom bg-white">
        <nav className="container navbar navbar-expand py-3" aria-label="Navegación principal">
          <Link className="navbar-brand brand-mark" to="/">
            NailStudio
          </Link>
          <Link className="btn btn-outline-secondary btn-sm ms-auto" to="/admin">
            Administración
          </Link>
        </nav>
      </header>
      <main className="container py-5">
        <Outlet />
      </main>
    </div>
  )
}
