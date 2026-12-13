import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/ui/Alert.jsx'
import { EmptyState } from '../../components/EmptyState.jsx'
import { OrderSummary } from '../../components/OrderSummary.jsx'
import { StorePageHeading } from '../../components/StorePageHeading.jsx'
import { useCart } from '../../hooks/useCart.js'
import { apiConfig } from '../../services/apiConfig.js'
import { promotionRepository } from '../../services/promotionRepository.js'

export function CartPage() {
  const [promotionsState, setPromotionsState] = useState(() => ({
    isLoading: apiConfig.dataSource === 'rest',
    error: null,
    promotions: [],
  }))
  const [cartActionError, setCartActionError] = useState(null)
  const {
    items,
    subtotal,
    discount,
    total,
    demoDiscountApplied,
    appliedPromotion,
    remoteError,
    setDemoDiscount,
    setAppliedPromotion,
    refreshRemoteCart,
    removeItem,
    clearCart,
  } = useCart()

  useEffect(() => {
    if (apiConfig.dataSource !== 'rest') return undefined

    let active = true
    refreshRemoteCart().catch((error) => {
      if (active) setCartActionError(error)
    })
    promotionRepository.getAll()
      .then((promotions) => {
        if (active) setPromotionsState({ isLoading: false, error: null, promotions })
      })
      .catch((error) => {
        if (active) setPromotionsState({ isLoading: false, error, promotions: [] })
      })

    return () => {
      active = false
    }
  }, [refreshRemoteCart])

  const [today] = useState(() => {
    const now = new Date()
    return [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
    ].join('-')
  })

  const promotionOptions = useMemo(() => {
    return promotionsState.promotions.flatMap((promotion) => {
      if (['inactive', 'inactiva', 'inactivo'].includes(String(promotion.status).toLowerCase())) return []
      if (promotion.startDate && String(promotion.startDate).slice(0, 10) > today) return []
      if (promotion.endDate && String(promotion.endDate).slice(0, 10) < today) return []
      return items.flatMap((item) => {
        const discountPercent = Number(promotion.serviceDiscounts?.[item.id])
        if (!discountPercent) return []
        return [{
          promotionId: promotion.id,
          promotionName: promotion.name,
          serviceId: item.id,
          serviceName: item.name,
          discountPercent,
        }]
      })
    })
  }, [items, promotionsState.promotions, today])

  const selectedPromotion = promotionOptions.find((option) => (
    option.promotionId === appliedPromotion?.promotionId
    && option.serviceId === appliedPromotion?.serviceId
  ))
  const selectedPromotionValue = selectedPromotion
    ? `${selectedPromotion.promotionId}::${selectedPromotion.serviceId}`
    : ''

  function handlePromotionChange(event) {
    const selected = promotionOptions.find((option) => (
      `${option.promotionId}::${option.serviceId}` === event.target.value
    ))
    setAppliedPromotion(selected || null)
  }

  async function handleRemoveItem(id) {
    setCartActionError(null)
    try {
      await removeItem(id)
    } catch (error) {
      setCartActionError(error)
    }
  }

  async function handleClearCart() {
    setCartActionError(null)
    try {
      await clearCart()
    } catch (error) {
      setCartActionError(error)
    }
  }

  return (
    <div className="content-container store-page-content">
      <StorePageHeading
        eyebrow="Solicitud de reserva"
        title="Mis reservas"
        description="Revisa los servicios que quieres incluir en una solicitud de reserva."
      />
      {remoteError && (
        <Alert variant="danger">No se pudo sincronizar tu carrito con el servidor: {remoteError.message}</Alert>
      )}
      {cartActionError && <Alert variant="danger">{cartActionError.message}</Alert>}
      {items.length === 0 ? (
        <EmptyState
          title="Aún no tienes reservas"
          message="Explora el catálogo y elige los servicios que quieres reservar."
          linkTo="/services"
          linkLabel="Explorar servicios"
        />
      ) : (
        <div className="row g-4 cart-page-layout">
          <div className="col-lg-7">
            <OrderSummary
              discount={discount}
              items={items}
              onRemove={handleRemoveItem}
              subtotal={subtotal}
              title={`Servicios seleccionados (${items.length})`}
              total={total}
            />
            {apiConfig.dataSource === 'rest' ? (
              <div className="studio-form-field">
                <label className="form-label" htmlFor="cart-promotion">Promoción</label>
                <select
                  className="form-select"
                  disabled={promotionsState.isLoading}
                  id="cart-promotion"
                  onChange={handlePromotionChange}
                  value={selectedPromotionValue}
                >
                  <option value="">Sin promoción</option>
                  {promotionOptions.map((option) => (
                    <option key={`${option.promotionId}-${option.serviceId}`} value={`${option.promotionId}::${option.serviceId}`}>
                      {option.promotionName} · {option.serviceName} · {option.discountPercent}% de descuento
                    </option>
                  ))}
                </select>
                {promotionsState.error && (
                  <Alert variant="danger">No se pudieron cargar las promociones: {promotionsState.error.message}</Alert>
                )}
              </div>
            ) : (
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
            )}
          </div>
          <aside className="col-lg-5">
            <div className="cart-next-steps">
              <h2>¿Continuamos?</h2>
              <p>En el siguiente paso podrás indicar tus datos y una preferencia de fecha y hora.</p>
              <Link className="btn btn-brand studio-button w-100" to="/checkout">
                Continuar con la reserva
              </Link>
              <Link className="cart-secondary-link" to="/services">Seguir explorando servicios</Link>
              <button className="cart-clear-button" onClick={handleClearCart} type="button">
                Vaciar selección
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
