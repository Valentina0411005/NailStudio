import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../hooks/useCart.js'
import { Alert } from './ui/Alert.jsx'
import { Button } from './ui/Button.jsx'
import { Modal } from './ui/Modal.jsx'

const navigationItems = [
  { label: 'Inicio', target: 'home' },
  { label: 'Servicios', target: 'services' },
  { label: 'Categorías', target: 'categories' },
  { label: 'Ofertas', target: 'offers' },
  { label: 'Nosotros', target: 'about' },
  { label: 'Blog', target: 'blog' },
  { label: 'Contacto', target: 'contact' },
]

export function StoreHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeDialog, setActiveDialog] = useState(null)
  const { items } = useCart()
  const cartCount = items.reduce((total, item) => total + item.quantity, 0)
  const closeDialog = () => setActiveDialog(null)

  const renderNavigationItems = () =>
    navigationItems.map((item) => (
      <Link
        className="store-nav-link"
        key={item.target}
        to={`/#${item.target}`}
        onClick={() => setMenuOpen(false)}
      >
        {item.label}
      </Link>
    ))

  const renderActions = () => (
    <div className="store-header-actions">
      <Button
        className="header-login-button"
        variant="outline-brand"
        onClick={() => {
          setMenuOpen(false)
          setActiveDialog('login')
        }}
      >
        Iniciar sesión
      </Button>
      <Button
        className="header-cart-button"
        variant="soft-brand"
        aria-label={`Abrir carrito, ${cartCount} artículos`}
        onClick={() => {
          setMenuOpen(false)
          setActiveDialog('cart')
        }}
      >
        Carrito <span className="cart-count">{cartCount}</span>
      </Button>
    </div>
  )

  return (
    <>
      <header className="store-header">
        <div className="store-header-inner">
          <Link className="brand-lockup" to="/#home" onClick={() => setMenuOpen(false)}>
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
        open={activeDialog === 'login'}
        title="Iniciar sesión"
        onClose={closeDialog}
      >
        <Alert variant="light">
          El acceso estará disponible cuando se definan el flujo de autenticación y su conexión con el backend.
        </Alert>
      </Modal>

      <Modal
        open={activeDialog === 'cart'}
        title={`Tu carrito (${cartCount})`}
        onClose={closeDialog}
      >
        {items.length === 0 ? (
          <p className="mb-0">Tu carrito está vacío por ahora.</p>
        ) : (
          <ul className="cart-preview-list">
            {items.map((item) => (
              <li key={item.id}>
                <span>{item.name}</span>
                <span className="text-secondary">× {item.quantity}</span>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </>
  )
}
