import { useCart } from '../hooks/useCart.js'
import { Button } from './ui/Button.jsx'

export function ServiceSelectionButton({ service, promotion = null }) {
  const { items, addItem, removeItem } = useCart()
  const isSelected = items.some((item) => item.id === service.id)

  return (
    <Button
      variant={isSelected ? 'soft-brand' : 'brand'}
      aria-pressed={isSelected}
      onClick={() => {
        if (isSelected) {
          removeItem(service.id)
          return
        }
        addItem(promotion ? { ...service, promotionId: promotion.id } : service)
      }}
    >
      {isSelected ? 'Quitar de la reserva' : promotion ? 'Agregar al carro' : 'Reservar'}
    </Button>
  )
}
