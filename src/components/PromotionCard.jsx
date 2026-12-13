import { useNavigate } from 'react-router-dom'
import { useCart } from '../hooks/useCart.js'
import { formatCurrency } from '../utils/formatCurrency.js'
import { Card } from './ui/Card.jsx'
import { StatusBadge } from './ui/StatusBadge.jsx'
import { Button } from './ui/Button.jsx'

export function PromotionCard({ promotion, promotions: promotionOptions, services = [] }) {
  const navigate = useNavigate()
  const { items, addItem } = useCart()
  const promotions = promotionOptions || [promotion]
  const offeredServices = services.flatMap((service) => {
    if (service.status === 'Inactivo') return []
    const servicePromotion = promotions.find((candidate) => (
      Object.hasOwn(candidate.serviceDiscounts || {}, service.id)
    ))
    return servicePromotion ? [{ service, promotion: servicePromotion }] : []
  })
  const dateRanges = [...new Set(promotions.map(({ startDate, endDate }) => `${startDate} – ${endDate}`))]

  return (
    <Card className="promotion-card">
      <div className="promotion-content">
        <div className="promotion-card-heading">
          <h3>{promotions.length > 1 ? 'Ofertas especiales' : promotion.name}</h3>
          <StatusBadge variant="gold">{promotions.length > 1 ? 'Activas' : promotion.status}</StatusBadge>
        </div>
        <p>{promotions.length > 1
          ? 'Elige el servicio que quieres reservar y agrega tu oferta al carro.'
          : promotion.description}
        </p>
        {offeredServices.length > 0 ? (
          <div className="promotion-service-grid">
            {offeredServices.map(({ service, promotion: servicePromotion }) => {
              const discountPercent = servicePromotion.serviceDiscounts[service.id]
              const promotionalPrice = Math.round(service.price * (1 - discountPercent / 100))
              const isInCart = items.some((item) => item.id === service.id)
              return (
                <Card className="promotion-service-card" key={service.id}>
                  <img
                    className="promotion-service-image"
                    src={service.image}
                    alt={`Imagen de ${service.name}`}
                    loading="lazy"
                  />
                  <div className="promotion-service-content">
                    <h4>{service.name}</h4>
                    <p className="promotion-service-prices">
                      <s>{formatCurrency(service.price)}</s>
                      <strong>{formatCurrency(promotionalPrice)}</strong>
                      <span>{discountPercent}% dcto.</span>
                    </p>
                    <Button
                      className="w-100"
                      disabled={isInCart}
                      onClick={() => {
                        addItem(service)
                        navigate(`/cart?promotionId=${encodeURIComponent(servicePromotion.id)}&serviceId=${encodeURIComponent(service.id)}`)
                      }}
                    >
                      {isInCart ? 'Ya está en el carro' : 'Agregar al carro'}
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
        ) : (
          <p>Esta oferta no tiene servicios asociados para reservar.</p>
        )}
        {dateRanges.length === 1 && <p className="promotion-dates">{dateRanges[0]}</p>}
      </div>
    </Card>
  )
}
