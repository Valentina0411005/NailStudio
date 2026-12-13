import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LoadingState } from '../components/LoadingState.jsx'
import { Alert } from '../components/ui/Alert.jsx'
import { ADMIN_ROLES } from '../contexts/adminRoles.js'
import { useAdminRole } from '../hooks/useAdminRole.js'

const navigationItems = [
  { label: 'Resumen', to: '/admin', roles: [ADMIN_ROLES.administrator] },
  { label: 'Servicios', to: '/admin/services', roles: [ADMIN_ROLES.administrator, ADMIN_ROLES.seller] },
  { label: 'Categorías', to: '/admin/categories', roles: [ADMIN_ROLES.administrator] },
  { label: 'Usuarios', to: '/admin/users', roles: [ADMIN_ROLES.administrator] },
  { label: 'Promociones', to: '/admin/promotions', roles: [ADMIN_ROLES.administrator] },
  { label: 'Reservas y operaciones', to: '/admin/operations', roles: [ADMIN_ROLES.administrator, ADMIN_ROLES.seller] },
]

const roleLabels = {
  [ADMIN_ROLES.administrator]: 'Administrador',
  [ADMIN_ROLES.seller]: 'Vendedor',
  [ADMIN_ROLES.customer]: 'Cliente',
}

function canAccessPath(pathname, role) {
  if (role === ADMIN_ROLES.administrator) return true
  if (role !== ADMIN_ROLES.seller) return false
  return pathname === '/admin'
    || pathname === '/admin/services'
    || (pathname !== '/admin/services/new' && /^\/admin\/services\/[^/]+$/.test(pathname))
    || pathname === '/admin/operations'
    || /^\/admin\/operations\/[^/]+$/.test(pathname)
}

function AccessRestrictedMessage({ role }) {
  if (!role) {
    return (
      <section className="admin-restricted-panel">
        <h1>Inicia sesión para continuar</h1>
        <p>El acceso al panel depende del rol asignado a tu cuenta por NailStudio.</p>
        <Link className="btn btn-brand studio-button" to="/account/login">Iniciar sesión</Link>
      </section>
    )
  }
  const isCustomer = role === ADMIN_ROLES.customer
  return (
    <section className="admin-restricted-panel">
      <h1>{isCustomer ? 'Vista de cliente' : 'Acceso limitado'}</h1>
      <p>
        {isCustomer
          ? 'El rol Cliente utiliza la tienda pública y su perfil.'
          : 'El rol Vendedor solo puede consultar servicios y reservas u operaciones.'}
      </p>
      <div className="admin-inline-actions">
        <Link className="btn btn-brand studio-button" to={isCustomer ? '/' : '/admin/services'}>
          {isCustomer ? 'Ir a la tienda' : 'Ver servicios'}
        </Link>
        {isCustomer && (
          <Link className="btn btn-outline-brand studio-button" to="/account/profile">
            Ir a mi perfil
          </Link>
        )}
      </div>
    </section>
  )
}

export function AdminLayout() {
  const { role, user, isLoading, error: sessionError, logout } = useAdminRole()
  const location = useLocation()
  const navigate = useNavigate()
  const [navigationOpen, setNavigationOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const allowed = Boolean(role && canAccessPath(location.pathname, role))
  const visibleItems = navigationItems.filter((item) => item.roles.includes(role))

  async function closeSession() {
    setLogoutError('')
    try {
      await logout()
      setNavigationOpen(false)
      navigate('/account/login')
    } catch (error) {
      setLogoutError(error.message)
    }
  }

  return (
    <div className="page-shell admin-shell">
      <header className="admin-header">
        <Link className="brand-lockup" to="/admin" aria-label="NailStudio, administración">
          <span className="brand-monogram" aria-hidden="true">N</span>
          <span className="brand-wordmark">NailStudio</span>
        </Link>
        <div className="admin-header-actions">
          <span className="admin-profile-name">
            {user?.fullName || user?.name || ''}{role ? ` · ${roleLabels[role]}` : ''}
          </span>
          <Link className="admin-store-link" to="/">Volver a la tienda</Link>
          {role && <button className="admin-logout-button" type="button" onClick={closeSession}>Cerrar sesión</button>}
          <button
            className="admin-nav-toggle"
            type="button"
            aria-expanded={navigationOpen}
            aria-controls="admin-navigation"
            onClick={() => setNavigationOpen((isOpen) => !isOpen)}
          >
            {navigationOpen ? 'Cerrar menú' : 'Menú'}
          </button>
        </div>
      </header>
      <div className="admin-workspace">
        <aside
          id="admin-navigation"
          className={`admin-sidebar${navigationOpen ? ' is-open' : ''}`}
          aria-label="Navegación administrativa"
        >
          <p className="admin-sidebar-label">Espacio de trabajo</p>
          <nav className="admin-sidebar-navigation">
            {visibleItems.map((item) => (
              <NavLink
                key={item.to}
                className={({ isActive }) => `admin-sidebar-link${isActive ? ' is-active' : ''}`}
                to={item.to}
                end={item.to === '/admin'}
                onClick={() => setNavigationOpen(false)}
              >
                <span aria-hidden="true">◈</span>
                {item.label}
              </NavLink>
            ))}
            {role === ADMIN_ROLES.customer && (
              <>
                <Link className="admin-sidebar-link" to="/" onClick={() => setNavigationOpen(false)}>Tienda pública</Link>
                <Link className="admin-sidebar-link" to="/account/profile" onClick={() => setNavigationOpen(false)}>Mi perfil</Link>
              </>
            )}
          </nav>
        </aside>
        <main className="admin-main">
          {sessionError && (
            <Alert variant="danger">No se pudo verificar tu sesión: {sessionError.message}</Alert>
          )}
          {logoutError && <Alert variant="danger">No se pudo cerrar la sesión: {logoutError}</Alert>}
          {isLoading ? <LoadingState /> : allowed ? <Outlet /> : <AccessRestrictedMessage role={role} />}
        </main>
      </div>
      <footer className="admin-footer">
        <span>NailStudio · Panel administrativo</span>
      </footer>
    </div>
  )
}
