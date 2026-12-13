import { Link } from 'react-router-dom'
import { formatCurrency } from '../utils/formatCurrency.js'
import { Card } from './ui/Card.jsx'
import { StatusBadge } from './ui/StatusBadge.jsx'
import { ServiceSelectionButton } from './ServiceSelectionButton.jsx'
import { promotionalServicePrice } from '../utils/servicePromotions.js'

export function ServiceCard({ service, promotion = null }) {
  const discountPercent = promotion?.serviceDiscounts?.[service.id]
  const promotionalPrice = discountPercent
    ? promotionalServicePrice(service.price, discountPercent)
    : null

  return (
    <Card className="service-product-card h-100">
      <Link
        className="service-image-link"
        to={`/services/${service.id}`}
        aria-label={`Ver detalle de ${service.name}`}
      >
        <img
          alt={`Fotografía ilustrativa de ${service.name}`}
          className="service-product-image"
          loading="lazy"
          src={service.image}
        />
      </Link>
      <div className="service-product-content">
        <div className="service-product-meta">
          <span>{service.categoryName}</span>
          <StatusBadge>{service.status}</StatusBadge>
        </div>
        <h3><Link to={`/services/${service.id}`}>{service.name}</Link></h3>
        <p>{service.description}</p>
        <div className="service-product-facts">
          <span>{service.durationMinutes} min</span>
          <div className="service-product-price">
            {promotionalPrice !== null && <s>{formatCurrency(service.price)}</s>}
            <strong>{formatCurrency(promotionalPrice ?? service.price)}</strong>
            {discountPercent && <span>{discountPercent}% dcto.</span>}
          </div>
        </div>
        <div className="service-product-actions">
          <Link className="service-detail-link" to={`/services/${service.id}`}>
            Ver detalle <span aria-hidden="true">↗</span>
          </Link>
          <ServiceSelectionButton service={service} promotion={promotion} />
        </div>
      </div>
    </Card>
  )
}
