import { useCart } from '../hooks/useCart.js'
import { Button } from './ui/Button.jsx'

export function ServiceSelectionButton({ service }) {
  const { items, addItem, removeItem } = useCart()
  const isSelected = items.some((item) => item.id === service.id)

  return (
    <Button
      variant={isSelected ? 'soft-brand' : 'brand'}
      aria-pressed={isSelected}
      onClick={() => (isSelected ? removeItem(service.id) : addItem(service))}
    >
      {isSelected ? 'Quitar de selección' : 'Agregar al carrito'}
    </Button>
  )
}
