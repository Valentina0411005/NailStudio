import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ADMIN_ROLES } from '../contexts/adminRoles.js'
import { useAdminRole } from '../hooks/useAdminRole.js'
import { apiConfig } from '../services/apiConfig.js'
import { authRepository } from '../services/authRepository.js'
import { Alert } from '../components/ui/Alert.jsx'
import { LoadingState } from '../components/LoadingState.jsx'

const navigationItems = [
  { label: 'Resumen', to: '/admin', roles: [ADMIN_ROLES.administrator] },
  { label: 'Servicios', to: '/admin/services', roles: [ADMIN_ROLES.administrator, ADMIN_ROLES.seller] },
  { label: 'Categorías', to: '/admin/categories', roles: [ADMIN_ROLES.administrator] },
  { label: 'Usuarios', to: '/admin/users', roles: [ADMIN_ROLES.administrator] },
  { label: 'Promociones', to: '/admin/promotions', roles: [ADMIN_ROLES.administrator] },
  { label: 'Reservas y operaciones', to: '/admin/operations', roles: [ADMIN_ROLES.administrator, ADMIN_ROLES.seller] },
  { label: 'Mensajes', to: '/admin/messages', roles: [ADMIN_ROLES.administrator] },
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
  const { role, setRole } = useAdminRole()
  const location = useLocation()
  const navigate = useNavigate()
  const [navigationOpen, setNavigationOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const isRestSource = apiConfig.dataSource === 'rest'
  const [sessionState, setSessionState] = useState({
    user: null,
    isLoading: isRestSource,
    error: null,
  })
  const allowed = canAccessPath(location.pathname, role)
  const visibleItems = navigationItems.filter((item) => item.roles.includes(role))

  useEffect(() => {
    if (!isRestSource) return undefined

    let active = true
    authRepository.getSession()
      .then((user) => {
        if (active) {
          setSessionState({ user, isLoading: false, error: null })
          setRole(user?.role || ADMIN_ROLES.customer)
        }
      })
      .catch((error) => {
        if (active) {
          setSessionState({ user: null, isLoading: false, error })
          setRole(ADMIN_ROLES.customer)
        }
      })

    return () => {
      active = false
    }
  }, [isRestSource, setRole])

  async function closeSession() {
    setLogoutError('')
    setNavigationOpen(false)
    if (isRestSource) {
      try {
        await authRepository.logout()
        setRole(ADMIN_ROLES.customer)
        navigate('/account/login', { replace: true })
      } catch (error) {
        setLogoutError(error.message)
      }
      return
    }

    setRole(ADMIN_ROLES.customer)
    navigate('/')
  }

  if (isRestSource && sessionState.isLoading) {
    return <LoadingState label="Verificando la sesión administrativa..." />
  }
  if (isRestSource && sessionState.error) {
    return (
      <main className="content-container store-page-content">
        <Alert variant="danger">No se pudo verificar la sesión: {sessionState.error.message}</Alert>
        <Link to="/account/login">Volver a iniciar sesión</Link>
      </main>
    )
  }
  if (isRestSource && !sessionState.user) {
    return <Navigate to="/account/login" replace state={{ from: location }} />
  }

  return (
    <div className="page-shell admin-shell">
      <header className="admin-header">
        <Link className="brand-lockup" to="/admin" aria-label="NailStudio, administración">
          <span className="brand-monogram" aria-hidden="true">N</span>
          <span className="brand-wordmark">NailStudio</span>
        </Link>
        <div className="admin-header-actions">
          {!isRestSource && (
            <label className="admin-role-switcher">
              <span>Rol de demostración</span>
              <select
                aria-label="Cambiar rol"
                value={role}
                onChange={(event) => {
                  setRole(event.target.value)
                  setNavigationOpen(false)
                }}
              >
                <option value={ADMIN_ROLES.administrator}>Administrador</option>
                <option value={ADMIN_ROLES.seller}>Vendedor</option>
                <option value={ADMIN_ROLES.customer}>Cliente</option>
              </select>
            </label>
          )}
          <span className="admin-profile-name">
            {isRestSource ? sessionState.user.fullName || sessionState.user.email : roleLabels[role]}
          </span>
          <Link className="admin-store-link" to="/">Volver a la tienda</Link>
          <button className="admin-logout-button" type="button" onClick={closeSession}>
            Cerrar sesión
          </button>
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
          {!isRestSource && (
            <Alert variant="info">
              Modo demostración: los roles y datos no representan una sesión administrativa real.
            </Alert>
          )}
          {logoutError && <Alert variant="danger">No se pudo cerrar la sesión: {logoutError}</Alert>}
          {allowed ? <Outlet /> : <AccessRestrictedMessage role={role} />}
        </main>
      </div>
      <footer className="admin-footer">
        <span>NailStudio · Panel administrativo</span>
      </footer>
    </div>
  )
}
