import { formatCurrency } from '../utils/formatCurrency.js'
import { Button } from './ui/Button.jsx'
import { Card } from './ui/Card.jsx'

export function OrderSummary({
  items,
  subtotal,
  discount,
  total,
  onRemove,
  title = 'Resumen de servicios',
}) {
  return (
    <Card className="order-summary-card">
      <h2>{title}</h2>
      <ul className="order-summary-items">
        {items.map((item) => (
          <li key={item.id}>
            <div>
              <strong>{item.name}</strong>
              <span>{item.durationMinutes} min · {formatCurrency(item.price)}</span>
            </div>
            {onRemove && (
              <Button
                aria-label={`Quitar ${item.name} de la reserva`}
                className="order-remove-button"
                variant="outline-brand"
                onClick={() => onRemove(item.id)}
              >
                Quitar
              </Button>
            )}
          </li>
        ))}
      </ul>
      <dl className="order-price-breakdown">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatCurrency(subtotal)}</dd>
        </div>
        <div>
          <dt>Descuento demostrativo</dt>
          <dd>-{formatCurrency(discount)}</dd>
        </div>
        <div className="order-total">
          <dt>Total demostrativo</dt>
          <dd>{formatCurrency(total)}</dd>
        </div>
      </dl>
      <p className="order-demo-note">
        Precios de ejemplo. No se realizará ningún cobro ni se confirmará una cita real.
      </p>
    </Card>
  )
}
