import { Link, Outlet } from 'react-router-dom'

export function AdminLayout() {
  return (
    <div className="page-shell admin-shell">
      <header className="admin-header">
        <Link className="brand-lockup" to="/admin">
          <span className="brand-monogram" aria-hidden="true">N</span>
          <span className="brand-wordmark">NailStudio</span>
        </Link>
        <div className="admin-header-actions">
          <span className="admin-environment-label">Administración</span>
          <Link className="admin-store-link" to="/#home">Volver a la tienda</Link>
        </div>
      </header>
      <div className="admin-workspace">
        <aside className="admin-sidebar" aria-label="Navegación administrativa">
          <p className="admin-sidebar-label">Espacio de trabajo</p>
          <Link className="admin-sidebar-link is-active" to="/admin" aria-current="page">
            <span aria-hidden="true">◈</span>
            Resumen
          </Link>
          <p className="admin-sidebar-note">
            Las herramientas de gestión se incorporarán en una etapa posterior.
          </p>
        </aside>
        <main className="admin-main">
          <Outlet />
        </main>
      </div>
      <footer className="admin-footer">
        <span>NailStudio · Panel de administración</span>
        <span>Acceso y datos de ejemplo</span>
      </footer>
    </div>
  )
}
