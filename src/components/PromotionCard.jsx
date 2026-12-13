import { Link } from 'react-router-dom'
import { formatCurrency } from '../utils/formatCurrency.js'
import { Card } from './ui/Card.jsx'
import { StatusBadge } from './ui/StatusBadge.jsx'

export function PromotionCard({ promotion }) {
  return (
    <Card className="promotion-card h-100">
      <img
        className="promotion-image"
        src={promotion.displayImage || promotion.image}
        alt={`Imagen ilustrativa: ${promotion.name}`}
        loading="lazy"
      />
      <div className="promotion-content">
        <div className="promotion-card-heading">
          <h3>{promotion.name}</h3>
          <StatusBadge variant="gold">{promotion.status}</StatusBadge>
        </div>
        <p>{promotion.description}</p>
        <div className="promotion-price-row">
          <span className="promotion-original-price">{formatCurrency(promotion.originalPrice)}</span>
          <strong>{formatCurrency(promotion.promotionalPrice)}</strong>
          <span className="promotion-discount">-{promotion.discountPercent}%</span>
        </div>
        <p className="promotion-dates">
          {promotion.startDate} – {promotion.endDate}
        </p>
        <Link className="service-detail-link" to="/services">
          Explorar servicios <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </Card>
  )
}
