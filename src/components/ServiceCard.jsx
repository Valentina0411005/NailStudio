import { Link } from 'react-router-dom'
import { formatCurrency } from '../utils/formatCurrency.js'
import { Card } from './ui/Card.jsx'
import { StatusBadge } from './ui/StatusBadge.jsx'
import { ServiceSelectionButton } from './ServiceSelectionButton.jsx'

export function ServiceCard({ service }) {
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
          src={service.displayImage || service.image}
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
          {Number.isInteger(service.stock) && (
            <span>{service.stock === 0 ? 'Sin cupos' : `${service.stock} cupos disponibles`}</span>
          )}
          <strong>{formatCurrency(service.price)}</strong>
        </div>
        <div className="service-product-actions">
          <Link className="service-detail-link" to={`/services/${service.id}`}>
            Ver detalle <span aria-hidden="true">↗</span>
          </Link>
          <ServiceSelectionButton service={service} />
        </div>
      </div>
    </Card>
  )
}
