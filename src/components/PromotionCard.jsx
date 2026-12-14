import { formatCurrency } from '../utils/formatCurrency.js'
import { Card } from './ui/Card.jsx'
import { StatusBadge } from './ui/StatusBadge.jsx'
import { ServiceSelectionButton } from './ServiceSelectionButton.jsx'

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
          <div className="promotion-original-line">
            <span className="promotion-original-price">{formatCurrency(promotion.originalPrice)}</span>
            <span className="promotion-discount">-{promotion.discountPercent}%</span>
          </div>
          <strong className="promotion-current-price">{formatCurrency(promotion.promotionalPrice)}</strong>
        </div>
        <p className="promotion-dates">
          {promotion.startDate} – {promotion.endDate}
        </p>
        <ServiceSelectionButton
          promotion={promotion}
          service={{
            id: promotion.serviceId,
            name: promotion.name,
            price: promotion.originalPrice,
            durationMinutes: promotion.durationMinutes,
          }}
        />
      </div>
    </Card>
  )
}
