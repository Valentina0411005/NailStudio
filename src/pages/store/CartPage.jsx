import { Link, useLocation } from 'react-router-dom'
import { EmptyState } from '../../components/EmptyState.jsx'
import { LoadingState } from '../../components/LoadingState.jsx'
import { OrderSummary } from '../../components/OrderSummary.jsx'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { Alert } from '../../components/ui/Alert.jsx'
import { useCart } from '../../hooks/useCart.js'

export function CartPage() {
  const location = useLocation()
  const {
    items,
    subtotal,
    discount,
    total,
    demoDiscountApplied,
    isCartReady,
    persistenceError,
    setDemoDiscount,
    removeItem,
    clearCart,
  } = useCart()

  return (
    <div className="content-container store-page-content">
      <StorePageHeading
        eyebrow="Solicitud de reserva"
        title="Mis reservas"
        description="Revisa los servicios que quieres incluir en una solicitud de reserva."
      />
      {!isCartReady && <LoadingState label="Cargando el carrito de tu cuenta..." />}
      {persistenceError && (
        <Alert variant="danger">
          No se pudo sincronizar el carrito con el servidor: {persistenceError.message}
        </Alert>
      )}
      {isCartReady && items.length === 0 ? (
        <EmptyState
          title="Aún no tienes reservas"
          message="Explora el catálogo y elige los servicios que quieres reservar."
          linkTo="/services"
          linkLabel="Explorar servicios"
        />
      ) : isCartReady && (
        <div className="row g-4 cart-page-layout">
          <div className="col-lg-7">
            <OrderSummary
              discount={discount}
              items={items}
              onRemove={removeItem}
              subtotal={subtotal}
              title={`Servicios seleccionados (${items.length})`}
              total={total}
            />
            <div className="cart-demo-discount">
              <label htmlFor="demo-discount">
                <input
                  checked={demoDiscountApplied}
                  id="demo-discount"
                  onChange={(event) => setDemoDiscount(event.target.checked)}
                  type="checkbox"
                />
                <span>Aplicar descuento del 10%</span>
              </label>
            </div>
          </div>
          <aside className="col-lg-5">
            <div className="cart-next-steps">
              <h2>¿Continuamos?</h2>
              <p>En el siguiente paso podrás indicar tus datos y una preferencia de fecha y hora.</p>
              <Link className="btn btn-brand studio-button w-100" to={`/checkout${location.search}`}>
                Continuar con la reserva
              </Link>
              <Link className="cart-secondary-link" to="/services">Seguir explorando servicios</Link>
              <button className="cart-clear-button" onClick={clearCart} type="button">
                Vaciar selección
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
