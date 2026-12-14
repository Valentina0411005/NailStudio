import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../hooks/useCart.js'
import { useAuthSession } from '../hooks/useAuthSession.js'
import { Button } from './ui/Button.jsx'
import { Modal } from './ui/Modal.jsx'
import { formatCurrency } from '../utils/formatCurrency.js'

const navigationItems = [
  { label: 'Inicio', to: '/' },
  { label: 'Servicios', to: '/services' },
  { label: 'Categorías', to: '/categories' },
  { label: 'Ofertas', to: '/offers' },
  { label: 'Nosotros', to: '/about' },
  { label: 'Blog', to: '/blog' },
  { label: 'Contacto', to: '/contact' },
]

export function StoreHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeDialog, setActiveDialog] = useState(null)
  const { items, removeItem, subtotal, discount, total } = useCart()
  const authSession = useAuthSession()
  const user = authSession?.user
  const accountName = user?.firstName
    || user?.fullName?.trim().split(/\s+/)[0]
    || user?.email
    || 'Mi perfil'
  const cartCount = items.length
  const closeDialog = () => setActiveDialog(null)

  const renderNavigationItems = () =>
    navigationItems.map((item) => (
      <Link
        className="store-nav-link"
        key={item.to}
        to={item.to}
        onClick={() => setMenuOpen(false)}
      >
        {item.label}
      </Link>
    ))

  const renderActions = () => (
    <div className="store-header-actions">
      {authSession?.status === 'loading' && (
        <span aria-live="polite" className="header-session-status">Verificando sesión...</span>
      )}
      {authSession?.status === 'error' && (
        <span className="header-session-status" role="status" title={authSession.error.message}>
          No se pudo verificar la sesión.
        </span>
      )}
      {authSession?.status !== 'loading' && (
        user ? (
          <Link
            aria-label={`Ir al perfil de ${accountName}`}
            className="btn btn-outline-brand studio-button header-account-link"
            onClick={() => setMenuOpen(false)}
            to="/account/profile"
          >
            Hola, {accountName}
          </Link>
        ) : (
          <Link
            className="btn btn-outline-brand studio-button header-login-button"
            onClick={() => setMenuOpen(false)}
            to="/account/login"
          >
            Iniciar sesión
          </Link>
        )
      )}
      <Button
        className="header-cart-button"
        variant="soft-brand"
        aria-label={`Abrir reservas, ${cartCount} ${cartCount === 1 ? 'servicio' : 'servicios'}`}
        onClick={() => {
          setMenuOpen(false)
          setActiveDialog('cart')
        }}
      >
        Reservas <span className="cart-count">{cartCount}</span>
      </Button>
    </div>
  )

  return (
    <>
      <header className="store-header">
        <div className="store-header-inner">
          <Link className="brand-lockup" to="/" onClick={() => setMenuOpen(false)}>
            <span className="brand-monogram" aria-hidden="true">N</span>
            <span className="brand-wordmark">NailStudio</span>
          </Link>

          <nav className="store-nav-desktop" aria-label="Navegación principal">
            {renderNavigationItems()}
          </nav>

          <div className="store-header-desktop-actions">{renderActions()}</div>

          <Button
            className="mobile-menu-toggle"
            variant="outline-brand"
            aria-expanded={menuOpen}
            aria-controls="mobile-store-navigation"
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
          >
            <span className="menu-toggle-lines" aria-hidden="true" />
            <span className="visually-hidden">{menuOpen ? 'Cerrar menú' : 'Abrir menú'}</span>
          </Button>
        </div>

        <div
          className="store-nav-mobile"
          hidden={!menuOpen}
          id="mobile-store-navigation"
        >
          <nav className="store-nav-mobile-links" aria-label="Navegación móvil">
            {renderNavigationItems()}
          </nav>
          {renderActions()}
        </div>
      </header>

      <Modal
        open={activeDialog === 'cart'}
        title={`Mis reservas (${cartCount})`}
        onClose={closeDialog}
      >
        {items.length === 0 ? (
          <div className="cart-modal-empty">
            <p>Aún no tienes servicios reservados.</p>
            <Link className="btn btn-outline-brand studio-button" onClick={closeDialog} to="/services">
              Explorar servicios
            </Link>
          </div>
        ) : (
          <>
            <ul className="cart-preview-list">
              {items.map((item) => (
                <li key={item.id}>
                  <span>{item.name}<small className="d-block text-secondary">{item.durationMinutes} min</small></span>
                  <span className="cart-preview-price">{formatCurrency(item.price)}</span>
                  <Button
                    aria-label={`Quitar ${item.name} de las reservas`}
                    className="cart-preview-remove"
                    variant="outline-brand"
                    onClick={() => removeItem(item.id)}
                  >
                    Quitar
                  </Button>
                </li>
              ))}
            </ul>
            <dl className="cart-modal-totals">
              <div><dt>Subtotal</dt><dd>{formatCurrency(subtotal)}</dd></div>
              <div><dt>Descuento</dt><dd>-{formatCurrency(discount)}</dd></div>
              <div><dt>Total</dt><dd>{formatCurrency(total)}</dd></div>
            </dl>
            <div className="cart-modal-actions">
              <Link className="btn btn-outline-brand studio-button" onClick={closeDialog} to="/cart">
                Ver reservas
              </Link>
              <Link className="btn btn-brand studio-button" onClick={closeDialog} to="/checkout">
                Continuar
              </Link>
            </div>
          </>
        )}
      </Modal>
    </>
  )
}
